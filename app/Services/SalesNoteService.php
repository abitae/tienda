<?php

namespace App\Services;

use App\Enums\SalesNoteStatus;
use App\Models\Order;
use App\Models\SalesNote;
use App\Models\SalesNoteSeries;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class SalesNoteService
{
    public function __construct(
        private SalesNotePdfService $pdfService
    ) {}

    public function createForOrder(Order $order): SalesNote
    {
        $existing = SalesNote::where('order_id', $order->id)->first();
        if ($existing) {
            return $existing;
        }

        return DB::transaction(function () use ($order) {
            $order->loadMissing(['orderItems', 'customer', 'branch', 'company']);
            $series = $this->reserveSeries($order);

            $salesNote = SalesNote::create([
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'order_id' => $order->id,
                'customer_id' => $order->customer_id,
                'series' => $series['series'],
                'correlative' => $series['correlative'],
                'full_number' => $series['full_number'],
                'status' => SalesNoteStatus::ISSUED,
                'issue_date' => $order->ordered_at ?? now(),
                'currency' => $order->currency,
                'customer_name' => $order->customer?->displayName(),
                'customer_document_type' => $order->customer?->document_type,
                'customer_document_number' => $order->customer?->document_number,
                'shipping_address_text' => $order->shipping_address_text,
                'billing_address_text' => $order->billing_address_text,
                'subtotal' => $order->subtotal,
                'tax_total' => $order->tax_total,
                'discount_total' => $order->discount_total,
                'total' => $order->total,
                'notes' => $order->notes,
            ]);

            foreach ($order->orderItems as $item) {
                $salesNote->items()->create([
                    'order_item_id' => $item->id,
                    'product_id' => $item->product_id,
                    'sku' => $item->product_sku,
                    'description' => $item->product_name,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'discount' => $item->discount,
                    'tax' => $item->tax,
                    'subtotal' => $item->subtotal,
                    'total' => $item->total,
                ]);
            }

            $salesNote->events()->create([
                'event' => 'issued',
                'payload' => ['order_id' => $order->id],
                'created_by' => $order->user_id,
                'created_at' => now(),
            ]);

            $this->storePdf($salesNote);

            return $salesNote->fresh(['items']);
        });
    }

    public function syncStatus(Order $order): ?SalesNote
    {
        $salesNote = SalesNote::where('order_id', $order->id)->first();
        if (! $salesNote) {
            return null;
        }

        $status = match (true) {
            $order->status === Order::STATUS_CANCELLED => SalesNoteStatus::CANCELLED,
            $order->payment_status === Order::PAYMENT_STATUS_PAID => SalesNoteStatus::PAID,
            $order->payment_status === Order::PAYMENT_STATUS_PARTIALLY_PAID => SalesNoteStatus::PAID_PARTIAL,
            default => SalesNoteStatus::ISSUED,
        };

        $updates = ['status' => $status];
        if ($status === SalesNoteStatus::CANCELLED && ! $salesNote->cancelled_at) {
            $updates['cancelled_at'] = now();
        }

        $salesNote->update($updates);
        $salesNote->events()->create([
            'event' => 'status_synced',
            'payload' => ['status' => $status, 'order_status' => $order->status, 'payment_status' => $order->payment_status],
            'created_by' => $order->user_id,
            'created_at' => now(),
        ]);

        return $salesNote->fresh();
    }

    public function cancel(SalesNote $salesNote, ?int $userId = null): SalesNote
    {
        $salesNote->update([
            'status' => SalesNoteStatus::CANCELLED,
            'cancelled_at' => now(),
        ]);

        $salesNote->events()->create([
            'event' => 'cancelled',
            'payload' => null,
            'created_by' => $userId,
            'created_at' => now(),
        ]);

        return $salesNote->fresh();
    }

    public function storePdf(SalesNote $salesNote): SalesNote
    {
        $disk = Storage::disk(config('einvoice.storage_disk'));
        $pdf = $this->pdfService->render($salesNote);
        $path = trim(config('einvoice.sales_note_prefix'), '/').'/'.$salesNote->company_id.'/'.now()->format('Y/m').'/'.$salesNote->full_number.'.pdf';
        $disk->put($path, $pdf);

        $salesNote->update([
            'pdf_path' => $path,
            'printed_at' => $salesNote->printed_at ?? now(),
        ]);

        return $salesNote->fresh();
    }

    private function reserveSeries(Order $order): array
    {
        $series = SalesNoteSeries::query()
            ->where('company_id', $order->company_id)
            ->where('branch_id', $order->branch_id)
            ->where('is_active', true)
            ->lockForUpdate()
            ->first();

        if (! $series) {
            $series = SalesNoteSeries::create([
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'series' => 'NV001',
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
