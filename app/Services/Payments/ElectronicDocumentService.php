<?php

namespace App\Services\Payments;

use App\Enums\ElectronicDocumentStatus;
use App\Enums\ReceiptType;
use App\Enums\SunatDocumentType;
use App\Models\ElectronicDocument;
use App\Models\Order;
use App\Models\SunatSeries;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ElectronicDocumentService
{
    public function __construct(
        private ElectronicDocumentStorageService $storageService,
        private ElectronicDocumentPdfService $pdfService
    ) {}

    public function shouldIssue(Order $order): bool
    {
        return in_array($order->receipt_type, [ReceiptType::BOLETA, ReceiptType::FACTURA], true);
    }

    public function queueForOrder(Order $order): ?ElectronicDocument
    {
        if (! $this->shouldIssue($order)) {
            return null;
        }

        $documentType = $order->receipt_type === ReceiptType::FACTURA
            ? SunatDocumentType::FACTURA
            : SunatDocumentType::BOLETA;

        $existing = ElectronicDocument::query()
            ->where('order_id', $order->id)
            ->where('document_type', $documentType)
            ->first();

        if ($existing) {
            return $existing;
        }

        $this->validateOrderForIssuance($order, $documentType);

        return DB::transaction(function () use ($order, $documentType) {
            $order->loadMissing(['company.einvoiceConfig', 'branch', 'customer', 'orderItems.product', 'salesNote']);
            $series = $this->reserveSeries($order, $documentType);

            $document = ElectronicDocument::create([
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'order_id' => $order->id,
                'sales_note_id' => $order->salesNote?->id,
                'customer_id' => $order->customer_id,
                'document_type' => $documentType,
                'series' => $series['series'],
                'correlative' => $series['correlative'],
                'full_number' => $series['full_number'],
                'currency' => $order->currency,
                'issue_date' => now(),
                'operation_type' => '0101',
                'status' => ElectronicDocumentStatus::QUEUED,
                'customer_name' => $order->customer?->displayName(),
                'customer_document_type' => $order->customer?->document_type,
                'customer_document_number' => $order->customer?->document_number,
                'total_taxed' => $order->subtotal,
                'total_igv' => $order->tax_total,
                'total_discount' => $order->discount_total,
                'subtotal' => $order->subtotal,
                'total' => $order->total,
                'request_payload' => [
                    'order_number' => $order->order_number,
                    'receipt_type' => $order->receipt_type,
                ],
            ]);

            foreach ($order->orderItems as $item) {
                $subtotal = (float) $item->subtotal;
                $tax = (float) $item->tax;
                $quantity = max((int) $item->quantity, 1);
                $unitValue = round($subtotal / $quantity, 2);
                $unitPrice = round(((float) $item->total) / $quantity, 2);

                $document->items()->create([
                    'order_item_id' => $item->id,
                    'product_id' => $item->product_id,
                    'sku' => $item->product_sku,
                    'description' => $item->product_name,
                    'sunat_product_code' => $item->product?->sunat_product_code,
                    'unit_code' => $item->product?->sunat_unit_code ?: 'NIU',
                    'quantity' => $quantity,
                    'unit_value' => $unitValue,
                    'unit_price' => $unitPrice,
                    'discount' => $item->discount,
                    'tax_base' => $subtotal,
                    'igv_percent' => $item->product?->tax_rate ?: 0,
                    'igv_amount' => $tax,
                    'affectation_igv_code' => $item->product?->affectation_igv_code ?: '10',
                    'line_subtotal' => $subtotal,
                    'line_total' => $item->total,
                ]);
            }

            $document->events()->create([
                'event' => 'queued',
                'payload' => ['order_id' => $order->id],
                'created_by' => $order->user_id,
                'created_at' => now(),
            ]);

            return $document->fresh(['items']);
        });
    }

    public function issue(ElectronicDocument $document, array $submissionResult): ElectronicDocument
    {
        return DB::transaction(function () use ($document, $submissionResult) {
            $updates = [
                'status' => $submissionResult['status'],
                'sunat_status' => $submissionResult['status'],
                'sunat_code' => $submissionResult['cdr_response']['code'] ?? $submissionResult['error']['code'] ?? null,
                'sunat_description' => $submissionResult['cdr_response']['description'] ?? $submissionResult['error']['message'] ?? null,
                'sunat_response_payload' => $submissionResult,
                'sent_at' => now(),
            ];

            if (! empty($submissionResult['xml'])) {
                $xmlPath = $this->storageService->put($document, 'xml', 'xml', $submissionResult['xml']);
                $updates['xml_signed_path'] = $xmlPath;
                $updates['xml_signed_content'] = $submissionResult['xml'];
                $updates['hash'] = sha1($submissionResult['xml']);
            }

            if (! empty($submissionResult['cdr'])) {
                $updates['cdr_zip_path'] = $this->storageService->put($document, 'cdr', 'zip', $submissionResult['cdr']);
            }

            if ($submissionResult['status'] === ElectronicDocumentStatus::ACCEPTED) {
                $updates['accepted_at'] = now();
            }

            if (in_array($submissionResult['status'], [ElectronicDocumentStatus::REJECTED, ElectronicDocumentStatus::ERROR], true)) {
                $updates['rejected_at'] = now();
                $updates['error_message'] = $submissionResult['error']['message'] ?? null;
            }

            $document->update($updates);
            $document->events()->create([
                'event' => 'submitted',
                'payload' => $submissionResult,
                'created_by' => $document->order?->user_id,
                'created_at' => now(),
            ]);

            if ($document->fresh()->status === ElectronicDocumentStatus::ACCEPTED) {
                $pdf = $this->pdfService->render($document->fresh(['items', 'company', 'branch', 'customer', 'relatedDocument']));
                $document->update([
                    'pdf_path' => $this->storageService->put($document, 'pdf', 'pdf', $pdf),
                ]);
            }

            return $document->fresh(['items']);
        });
    }

    public function retry(ElectronicDocument $document): ElectronicDocument
    {
        $document->update([
            'status' => ElectronicDocumentStatus::QUEUED,
            'sunat_status' => null,
            'sunat_code' => null,
            'sunat_description' => null,
            'error_message' => null,
        ]);

        $document->events()->create([
            'event' => 'retried',
            'payload' => null,
            'created_by' => null,
            'created_at' => now(),
        ]);

        return $document->fresh();
    }

    public function createCreditNote(ElectronicDocument $original, ?User $user = null): ElectronicDocument
    {
        if ($original->status !== ElectronicDocumentStatus::ACCEPTED) {
            throw ValidationException::withMessages([
                'document' => ['Only accepted documents can generate credit notes.'],
            ]);
        }

        $existing = ElectronicDocument::where('related_document_id', $original->id)
            ->where('document_type', SunatDocumentType::CREDIT_NOTE)
            ->first();
        if ($existing) {
            return $existing;
        }

        return DB::transaction(function () use ($original, $user) {
            $original->loadMissing(['order', 'salesNote', 'items', 'customer']);
            $series = $this->reserveSeries($original->order, SunatDocumentType::CREDIT_NOTE);

            $document = ElectronicDocument::create([
                'company_id' => $original->company_id,
                'branch_id' => $original->branch_id,
                'order_id' => $original->order_id,
                'sales_note_id' => $original->sales_note_id,
                'customer_id' => $original->customer_id,
                'related_document_id' => $original->id,
                'document_type' => SunatDocumentType::CREDIT_NOTE,
                'series' => $series['series'],
                'correlative' => $series['correlative'],
                'full_number' => $series['full_number'],
                'currency' => $original->currency,
                'issue_date' => now(),
                'operation_type' => '0101',
                'status' => ElectronicDocumentStatus::QUEUED,
                'customer_name' => $original->customer_name,
                'customer_document_type' => $original->customer_document_type,
                'customer_document_number' => $original->customer_document_number,
                'total_taxed' => $original->total_taxed,
                'total_exonerated' => $original->total_exonerated,
                'total_unaffected' => $original->total_unaffected,
                'total_igv' => $original->total_igv,
                'total_discount' => $original->total_discount,
                'subtotal' => $original->subtotal,
                'total' => $original->total,
                'request_payload' => ['reason' => 'credit_note_full_reversal'],
            ]);

            foreach ($original->items as $item) {
                $document->items()->create($item->only([
                    'order_item_id',
                    'product_id',
                    'sku',
                    'description',
                    'sunat_product_code',
                    'unit_code',
                    'quantity',
                    'unit_value',
                    'unit_price',
                    'discount',
                    'tax_base',
                    'igv_percent',
                    'igv_amount',
                    'affectation_igv_code',
                    'line_subtotal',
                    'line_total',
                ]));
            }

            $document->events()->create([
                'event' => 'queued_credit_note',
                'payload' => ['related_document_id' => $original->id],
                'created_by' => $user?->id,
                'created_at' => now(),
            ]);

            return $document->fresh(['items']);
        });
    }

    private function validateOrderForIssuance(Order $order, string $documentType): void
    {
        $order->loadMissing(['company.einvoiceConfig', 'branch', 'customer', 'orderItems.product']);

        if (! $order->company?->einvoiceConfig?->is_active) {
            throw ValidationException::withMessages(['einvoice' => ['Company e-invoice config is missing or inactive.']]);
        }

        if (! $order->company?->tax_id || ! $order->company?->legal_name) {
            throw ValidationException::withMessages(['company' => ['Company tax data is incomplete.']]);
        }

        if ($documentType === SunatDocumentType::FACTURA) {
            if (! $order->customer || $order->customer->document_type !== 'ruc' || strlen((string) $order->customer->document_number) !== 11 || ! $order->customer->business_name) {
                throw ValidationException::withMessages(['customer' => ['Factura requires customer with valid RUC and business name.']]);
            }
        }

        foreach ($order->orderItems as $item) {
            if (! $item->product || ! $item->product->sunat_unit_code || ! $item->product->affectation_igv_code) {
                throw ValidationException::withMessages([
                    'products' => ["Product {$item->product_name} is missing SUNAT tax data."],
                ]);
            }
        }
    }

    private function reserveSeries(Order $order, string $documentType): array
    {
        $defaultSeries = match ($documentType) {
            SunatDocumentType::FACTURA => 'F001',
            SunatDocumentType::BOLETA => 'B001',
            SunatDocumentType::CREDIT_NOTE => 'FC01',
            default => 'X001',
        };

        $series = SunatSeries::query()
            ->where('company_id', $order->company_id)
            ->where('branch_id', $order->branch_id)
            ->where('document_type', $documentType)
            ->where('is_active', true)
            ->lockForUpdate()
            ->first();

        if (! $series) {
            $series = SunatSeries::create([
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'document_type' => $documentType,
                'series' => $defaultSeries,
                'next_correlative' => 1,
                'is_active' => true,
            ]);
        }

        $correlative = $series->next_correlative;
        $series->update(['next_correlative' => $correlative + 1]);

        return [
            'series' => $series->series,
            'correlative' => $correlative,
            'full_number' => $series->series.'-'.str_pad((string) $correlative, 8, '0', STR_PAD_LEFT),
        ];
    }
}
