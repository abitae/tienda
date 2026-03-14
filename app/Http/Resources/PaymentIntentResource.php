<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentIntentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $base = [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'branch_id' => $this->branch_id,
            'order_id' => $this->order_id,
            'payment_gateway_id' => $this->payment_gateway_id,
            'company_payment_gateway_id' => $this->company_payment_gateway_id,
            'branch_payment_gateway_id' => $this->branch_payment_gateway_id,
            'provider_reference' => $this->provider_reference,
            'provider_payment_id' => $this->provider_payment_id,
            'provider_checkout_id' => $this->provider_checkout_id,
            'payment_method' => $this->payment_method,
            'currency' => $this->currency,
            'amount' => (string) $this->amount,
            'status' => $this->status,
            'provider_event' => $this->provider_event,
            'provider_status' => $this->provider_status,
            'decline_code' => $this->decline_code,
            'merchant_message' => $this->merchant_message,
            'user_message' => $this->user_message,
            'expires_at' => $this->expires_at?->toIso8601String(),
            'paid_at' => $this->paid_at?->toIso8601String(),
            'failed_at' => $this->failed_at?->toIso8601String(),
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'last_webhook_at' => $this->last_webhook_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];

        if ($request->routeIs('*.show')) {
            $base['request_payload'] = $this->request_payload;
            $base['response_payload'] = $this->response_payload;
        }

        $base['order'] = $this->whenLoaded('order', fn () => new OrderResource($this->order));
        $base['payment_gateway'] = $this->whenLoaded('paymentGateway', fn () => new PaymentGatewayResource($this->paymentGateway));
        $base['company_payment_gateway'] = $this->whenLoaded('companyPaymentGateway', fn () => new CompanyPaymentGatewayResource($this->companyPaymentGateway));

        return $base;
    }
}
