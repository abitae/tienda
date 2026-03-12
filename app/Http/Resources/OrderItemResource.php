<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_id' => $this->order_id,
            'product_id' => $this->product_id,
            'product_name' => $this->product_name,
            'product_sku' => $this->product_sku,
            'quantity' => $this->quantity,
            'unit_price' => (string) $this->unit_price,
            'discount' => (string) $this->discount,
            'tax' => (string) $this->tax,
            'subtotal' => (string) $this->subtotal,
            'total' => (string) $this->total,
        ];
    }
}
