<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'order_id' => $this->order_id,
            'payment_intent_id' => $this->payment_intent_id,
            'payment_gateway_id' => $this->payment_gateway_id,
            'amount' => (string) $this->amount,
            'method' => $this->method,
            'status' => $this->status,
            'reference' => $this->reference,
            'transaction_id' => $this->transaction_id,
            'paid_at' => $this->paid_at?->toIso8601String(),
            'notes' => $this->notes,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'order' => $this->whenLoaded('order', fn () => new OrderResource($this->order)),
            'payment_intent' => $this->whenLoaded('paymentIntent', fn () => new PaymentIntentResource($this->paymentIntent)),
            'payment_gateway' => $this->whenLoaded('paymentGateway', fn () => new PaymentGatewayResource($this->paymentGateway)),
        ];
    }
}
