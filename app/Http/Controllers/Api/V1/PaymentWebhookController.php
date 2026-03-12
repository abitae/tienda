<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaymentWebhookResource;
use App\Models\PaymentWebhook;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentWebhookController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', PaymentWebhook::class);
        $query = PaymentWebhook::query()->with('paymentGateway');
        if (!$request->user()->isSuperAdmin()) {
            $query->where('company_id', $request->user()->company_id);
        }
        if ($request->filled('payment_gateway_id')) {
            $query->where('payment_gateway_id', $request->integer('payment_gateway_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('provider_event')) {
            $query->where('provider_event', $request->input('provider_event'));
        }
        $result = $query->orderByDesc('created_at')->paginate($request->integer('per_page', 15));

        return ApiResponse::success(PaymentWebhookResource::collection($result), 'OK', 200);
    }

    public function show(PaymentWebhook $payment_webhook): JsonResponse
    {
        $this->authorize('view', $payment_webhook);

        return ApiResponse::success(new PaymentWebhookResource($payment_webhook->load('paymentGateway')), 'OK', 200);
    }
}
