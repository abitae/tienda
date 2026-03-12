<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Payment\StorePaymentRequest;
use App\Http\Requests\Refund\StoreRefundRequest;
use App\Http\Resources\PaymentResource;
use App\Http\Resources\RefundResource;
use App\Models\Order;
use App\Models\Payment;
use App\Services\PaymentService;
use App\Services\RefundService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct(
        private PaymentService $paymentService,
        private RefundService $refundService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Payment::class);
        $query = Payment::query()->forUser($request->user())->with(['order', 'paymentGateway']);
        if ($request->filled('order_id')) {
            $query->where('order_id', $request->integer('order_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('method')) {
            $query->where('method', $request->input('method'));
        }
        $result = $query->orderByDesc('created_at')->paginate($request->integer('per_page', 15));

        return ApiResponse::success(PaymentResource::collection($result), 'OK', 200);
    }

    public function store(StorePaymentRequest $request): JsonResponse
    {
        $order = Order::findOrFail($request->input('order_id'));
        $this->authorize('update', $order);
        $payment = $this->paymentService->register($order, $request->validated(), $request->user());

        return ApiResponse::success(new PaymentResource($payment), 'Payment registered', 201);
    }

    public function show(Payment $payment): JsonResponse
    {
        $this->authorize('view', $payment);

        return ApiResponse::success(new PaymentResource($payment->load(['order', 'paymentGateway', 'paymentIntent'])), 'OK', 200);
    }

    public function refund(StoreRefundRequest $request, Payment $payment): JsonResponse
    {
        $this->authorize('refund', $payment);
        $amount = $request->filled('amount') ? (float) $request->input('amount') : null;
        $refund = $this->refundService->refund($payment, $amount);

        return ApiResponse::success(new RefundResource($refund), 'Refund created', 201);
    }
}
