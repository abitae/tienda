<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Exceptions\NoPaymentGatewayResolvedException;
use App\Http\Requests\PaymentIntent\CreatePaymentIntentRequest;
use App\Http\Resources\PaymentIntentResource;
use App\Models\Order;
use App\Models\PaymentIntent;
use App\Services\Payments\PaymentOrchestratorService;
use App\Services\Payments\PaymentGatewayFactory;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentIntentController extends Controller
{
    public function __construct(
        private PaymentOrchestratorService $orchestrator,
        private PaymentGatewayFactory $factory
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', PaymentIntent::class);
        $query = PaymentIntent::query()->forUser($request->user())->with(['order', 'paymentGateway']);
        if ($request->filled('order_id')) {
            $query->where('order_id', $request->integer('order_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        $result = $query->orderByDesc('created_at')->paginate($request->integer('per_page', 15));

        return ApiResponse::success(PaymentIntentResource::collection($result), 'OK', 200);
    }

    public function store(CreatePaymentIntentRequest $request): JsonResponse
    {
        $order = Order::findOrFail($request->input('order_id'));
        $this->authorize('create', PaymentIntent::class);
        $this->authorize('view', $order);
        try {
            $intent = $this->orchestrator->createIntent($order, $request->only(['return_url', 'metadata']));
        } catch (NoPaymentGatewayResolvedException $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        } catch (\RuntimeException $e) {
            return ApiResponse::error($e->getMessage(), [], 400);
        }

        return ApiResponse::success(new PaymentIntentResource($intent->load(['order', 'paymentGateway'])), 'Payment intent created', 201);
    }

    public function show(PaymentIntent $payment_intent): JsonResponse
    {
        $this->authorize('view', $payment_intent);

        return ApiResponse::success(new PaymentIntentResource($payment_intent->load(['order', 'paymentGateway', 'companyPaymentGateway'])), 'OK', 200);
    }

    public function refreshStatus(PaymentIntent $payment_intent): JsonResponse
    {
        $this->authorize('view', $payment_intent);
        $config = $payment_intent->companyPaymentGateway;
        $gateway = $this->factory->make($payment_intent->paymentGateway);
        $result = $gateway->getPaymentStatus($payment_intent->provider_reference ?? '', $config);
        if ($result['success'] && isset($result['status'])) {
            $status = $result['status'];
            if (in_array($status, ['approved', 'paid'], true)) {
                $this->orchestrator->confirmPaymentFromProvider($payment_intent, array_merge($result, ['status' => \App\Enums\PaymentIntentStatus::APPROVED]));
            } elseif (in_array($status, ['failed', 'rejected'], true)) {
                $payment_intent->update(['status' => \App\Enums\PaymentIntentStatus::FAILED, 'failed_at' => now()]);
            }
        }
        $payment_intent->refresh();

        return ApiResponse::success(new PaymentIntentResource($payment_intent->load(['order', 'paymentGateway'])), 'OK', 200);
    }
}
