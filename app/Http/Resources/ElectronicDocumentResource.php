<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ElectronicDocumentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'branch_id' => $this->branch_id,
            'order_id' => $this->order_id,
            'sales_note_id' => $this->sales_note_id,
            'customer_id' => $this->customer_id,
            'related_document_id' => $this->related_document_id,
            'document_type' => $this->document_type,
            'series' => $this->series,
            'correlative' => $this->correlative,
            'full_number' => $this->full_number,
            'currency' => $this->currency,
            'issue_date' => $this->issue_date?->toIso8601String(),
            'operation_type' => $this->operation_type,
            'status' => $this->status,
            'sunat_status' => $this->sunat_status,
            'sunat_ticket' => $this->sunat_ticket,
            'sunat_code' => $this->sunat_code,
            'sunat_description' => $this->sunat_description,
            'hash' => $this->hash,
            'customer_name' => $this->customer_name,
            'customer_document_type' => $this->customer_document_type,
            'customer_document_number' => $this->customer_document_number,
            'xml_signed_path' => $this->xml_signed_path,
            'cdr_zip_path' => $this->cdr_zip_path,
            'pdf_path' => $this->pdf_path,
            'total_taxed' => (string) $this->total_taxed,
            'total_exonerated' => (string) $this->total_exonerated,
            'total_unaffected' => (string) $this->total_unaffected,
            'total_igv' => (string) $this->total_igv,
            'total_discount' => (string) $this->total_discount,
            'subtotal' => (string) $this->subtotal,
            'total' => (string) $this->total,
            'error_message' => $this->error_message,
            'sent_at' => $this->sent_at?->toIso8601String(),
            'accepted_at' => $this->accepted_at?->toIso8601String(),
            'rejected_at' => $this->rejected_at?->toIso8601String(),
            'items' => ElectronicDocumentItemResource::collection($this->whenLoaded('items')),
            'sales_note' => $this->whenLoaded('salesNote', fn () => new SalesNoteResource($this->salesNote)),
            'related_document' => $this->whenLoaded('relatedDocument', fn () => new self($this->relatedDocument)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
