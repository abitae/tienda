<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'user_id' => $this->user_id,
            'customer_id' => $this->customer_id,
            'branch_id' => $this->branch_id,
            'session_id' => $this->session_id,
            'status' => $this->status,
            'subtotal' => (string) $this->subtotal,
            'tax_total' => (string) $this->tax_total,
            'discount_total' => (string) $this->discount_total,
            'total' => (string) $this->total,
            'coupon_id' => $this->coupon_id,
            'expires_at' => $this->expires_at?->toIso8601String(),
            'items' => CartItemResource::collection($this->whenLoaded('items')),
            'coupon' => $this->whenLoaded('coupon', fn () => new CouponResource($this->coupon)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
