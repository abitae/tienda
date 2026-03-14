<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'user_id' => $this->user_id,
            'customer_id' => $this->customer_id,
            'branch_id' => $this->branch_id,
            'order_number' => $this->order_number,
            'status' => $this->status,
            'payment_status' => $this->payment_status,
            'fulfillment_status' => $this->fulfillment_status,
            'currency' => $this->currency,
            'subtotal' => (string) $this->subtotal,
            'tax_total' => (string) $this->tax_total,
            'discount_total' => (string) $this->discount_total,
            'shipping_cost' => (string) $this->shipping_cost,
            'total' => (string) $this->total,
            'notes' => $this->notes,
            'internal_notes' => $this->internal_notes,
            'shipping_address_text' => $this->shipping_address_text,
            'billing_address_text' => $this->billing_address_text,
            'payment_method' => $this->payment_method,
            'receipt_type' => $this->receipt_type,
            'ordered_at' => $this->ordered_at?->toIso8601String(),
            'paid_at' => $this->paid_at?->toIso8601String(),
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'order_items' => OrderItemResource::collection($this->whenLoaded('orderItems')),
            'payments' => PaymentResource::collection($this->whenLoaded('payments')),
            'sales_note' => $this->whenLoaded('salesNote', fn () => new SalesNoteResource($this->salesNote)),
            'electronic_documents' => ElectronicDocumentResource::collection($this->whenLoaded('electronicDocuments')),
            'shipment_guides' => ShipmentGuideResource::collection($this->whenLoaded('shipmentGuides')),
            'branch' => $this->whenLoaded('branch', fn () => new BranchResource($this->branch)),
            'customer' => $this->whenLoaded('customer', fn () => new CustomerResource($this->customer)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
