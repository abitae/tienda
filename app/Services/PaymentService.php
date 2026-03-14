<?php

namespace App\Services;

use App\Jobs\IssueElectronicDocumentJob;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use App\Services\Payments\ElectronicDocumentService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    public function __construct(
        private ActivityLogService $activityLogService,
        private SalesNoteService $salesNoteService,
        private ElectronicDocumentService $electronicDocumentService,
        private OrderService $orderService
    ) {}

    public function register(Order $order, array $data, User $user): Payment
    {
        if ($order->status === Order::STATUS_CANCELLED) {
            throw ValidationException::withMessages(['order' => ['Cannot register payment for a cancelled order.']]);
        }

        if ($order->status === Order::STATUS_PENDING_PAYMENT) {
            throw ValidationException::withMessages(['order' => ['Pending payment orders must be confirmed by the payment gateway webhook.']]);
        }

        $amount = (float) ($data['amount'] ?? 0);
        if ($amount <= 0) {
            throw ValidationException::withMessages(['amount' => ['Amount must be greater than zero.']]);
        }

        $data['company_id'] = $user->company_id ?? $order->company_id;
        $data['order_id'] = $order->id;
        $data['status'] = $data['status'] ?? Payment::STATUS_PENDING;
        if ($data['status'] === Payment::STATUS_APPROVED) {
            $data['paid_at'] = $data['paid_at'] ?? now();
        }

        return DB::transaction(function () use ($data, $order, $user) {
            $payment = Payment::create($data);
            $freshOrder = $this->finalizeApprovedOrder($order->fresh(), $payment->status === Payment::STATUS_APPROVED);

            $this->activityLogService->log($payment->company_id, $user->id, 'Payment', 'register', Payment::class, $payment->id, null, $payment->toArray());

            return $payment->fresh();
        });
    }

    public function finalizeGatewayPayment(Order $order): Order
    {
        return DB::transaction(function () use ($order) {
            return $this->finalizeApprovedOrder($order->fresh(), true);
        });
    }

    public function recalculateOrderPaymentStatus(Order $order): void
    {
        $totalPaid = $order->payments()
            ->where('status', Payment::STATUS_APPROVED)
            ->sum('amount');

        $orderTotal = (float) $order->total;
        if ($totalPaid >= $orderTotal) {
            $order->update([
                'payment_status' => Order::PAYMENT_STATUS_PAID,
                'paid_at' => $order->paid_at ?? now(),
            ]);
        } elseif ($totalPaid > 0) {
            $order->update(['payment_status' => Order::PAYMENT_STATUS_PARTIALLY_PAID]);
        } else {
            $order->update(['payment_status' => Order::PAYMENT_STATUS_PENDING]);
        }
    }

    private function finalizeApprovedOrder(Order $order, bool $paymentApproved): Order
    {
        $this->recalculateOrderPaymentStatus($order);

        $freshOrder = $order->fresh(['orderItems.product', 'company.einvoiceConfig', 'branch', 'customer', 'salesNote']);

        if ($paymentApproved && $freshOrder->payment_status === Order::PAYMENT_STATUS_PAID && $freshOrder->status === Order::STATUS_PENDING_PAYMENT) {
            $freshOrder = $this->orderService->confirmPendingPaymentOrder($freshOrder);
        }

        $this->salesNoteService->syncStatus($freshOrder);

        if ($paymentApproved && $freshOrder->payment_status === Order::PAYMENT_STATUS_PAID) {
            $document = $this->electronicDocumentService->queueForOrder($freshOrder);
            if ($document) {
                IssueElectronicDocumentJob::dispatch($document->id);
            }
        }

        return $freshOrder->fresh(['orderItems.product', 'company.einvoiceConfig', 'branch', 'customer', 'salesNote']);
    }
}
