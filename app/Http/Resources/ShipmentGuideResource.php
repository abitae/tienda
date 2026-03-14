<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShipmentGuideResource extends JsonResource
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
            'sunat_status' => $this->sunat_status,
            'sunat_ticket' => $this->sunat_ticket,
            'sunat_code' => $this->sunat_code,
            'sunat_description' => $this->sunat_description,
            'issue_date' => $this->issue_date?->toIso8601String(),
            'transfer_date' => $this->transfer_date?->toIso8601String(),
            'transfer_reason_code' => $this->transfer_reason_code,
            'transfer_reason_description' => $this->transfer_reason_description,
            'transport_mode' => $this->transport_mode,
            'gross_weight' => (string) $this->gross_weight,
            'weight_unit' => $this->weight_unit,
            'package_count' => $this->package_count,
            'recipient_name' => $this->recipient_name,
            'recipient_document_type' => $this->recipient_document_type,
            'recipient_document_number' => $this->recipient_document_number,
            'departure_ubigeo' => $this->departure_ubigeo,
            'departure_address' => $this->departure_address,
            'arrival_ubigeo' => $this->arrival_ubigeo,
            'arrival_address' => $this->arrival_address,
            'transportist_document_type' => $this->transportist_document_type,
            'transportist_document_number' => $this->transportist_document_number,
            'transportist_name' => $this->transportist_name,
            'transportist_mtc' => $this->transportist_mtc,
            'vehicle_plate' => $this->vehicle_plate,
            'driver_document_type' => $this->driver_document_type,
            'driver_document_number' => $this->driver_document_number,
            'xml_signed_path' => $this->xml_signed_path,
            'cdr_zip_path' => $this->cdr_zip_path,
            'pdf_path' => $this->pdf_path,
            'error_message' => $this->error_message,
            'accepted_at' => $this->accepted_at?->toIso8601String(),
            'items' => ShipmentGuideItemResource::collection($this->whenLoaded('items')),
            'order' => $this->whenLoaded('order', fn () => new OrderResource($this->order)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
