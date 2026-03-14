<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SalesNoteResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'branch_id' => $this->branch_id,
            'order_id' => $this->order_id,
            'customer_id' => $this->customer_id,
            'series' => $this->series,
            'correlative' => $this->correlative,
            'full_number' => $this->full_number,
            'status' => $this->status,
            'issue_date' => $this->issue_date?->toIso8601String(),
            'currency' => $this->currency,
            'customer_name' => $this->customer_name,
            'customer_document_type' => $this->customer_document_type,
            'customer_document_number' => $this->customer_document_number,
            'shipping_address_text' => $this->shipping_address_text,
            'billing_address_text' => $this->billing_address_text,
            'subtotal' => (string) $this->subtotal,
            'tax_total' => (string) $this->tax_total,
            'discount_total' => (string) $this->discount_total,
            'total' => (string) $this->total,
            'notes' => $this->notes,
            'pdf_path' => $this->pdf_path,
            'printed_at' => $this->printed_at?->toIso8601String(),
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'items' => SalesNoteItemResource::collection($this->whenLoaded('items')),
            'order' => $this->whenLoaded('order', fn () => new OrderResource($this->order)),
            'customer' => $this->whenLoaded('customer', fn () => new CustomerResource($this->customer)),
            'branch' => $this->whenLoaded('branch', fn () => new BranchResource($this->branch)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
