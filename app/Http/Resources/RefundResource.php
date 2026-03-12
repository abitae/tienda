<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RefundResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_id' => $this->order_id,
            'payment_id' => $this->payment_id,
            'payment_gateway_id' => $this->payment_gateway_id,
            'amount' => (string) $this->amount,
            'status' => $this->status,
            'provider_refund_id' => $this->provider_refund_id,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
