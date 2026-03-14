<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ElectronicDocumentItemResource extends JsonResource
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
            'unit_value' => (string) $this->unit_value,
            'unit_price' => (string) $this->unit_price,
            'discount' => (string) $this->discount,
            'tax_base' => (string) $this->tax_base,
            'igv_percent' => (string) $this->igv_percent,
            'igv_amount' => (string) $this->igv_amount,
            'affectation_igv_code' => $this->affectation_igv_code,
            'line_subtotal' => (string) $this->line_subtotal,
            'line_total' => (string) $this->line_total,
        ];
    }
}
