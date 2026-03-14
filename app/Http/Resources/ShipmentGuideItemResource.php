<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShipmentGuideItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_item_id' => $this->order_item_id,
            'product_id' => $this->product_id,
            'sku' => $this->sku,
            'description' => $this->description,
            'sunat_product_code' => $this->sunat_product_code,
            'unit_code' => $this->unit_code,
            'quantity' => $this->quantity,
        ];
    }
}
