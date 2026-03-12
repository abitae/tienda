<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    public function __construct(
        private ActivityLogService $activityLogService
    ) {}

    public function register(Order $order, array $data, User $user): Payment
    {
        if ($order->status === Order::STATUS_CANCELLED) {
            throw ValidationException::withMessages(['order' => ['Cannot register payment for a cancelled order.']]);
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
            $this->recalculateOrderPaymentStatus($order->fresh());
            $this->activityLogService->log($payment->company_id, $user->id, 'Payment', 'register', Payment::class, $payment->id, null, $payment->toArray());

            return $payment->fresh();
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
}
