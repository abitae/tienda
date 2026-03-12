<?php

namespace App\Services;

use App\Enums\RefundStatus;
use App\Models\CompanyPaymentGateway;
use App\Models\Payment;
use App\Models\Refund;
use App\Services\Payments\PaymentGatewayFactory;
use Illuminate\Support\Facades\DB;

class RefundService
{
    public function __construct(
        private PaymentGatewayFactory $gatewayFactory,
        private PaymentService $paymentService
    ) {}

    public function refund(Payment $payment, ?float $amount = null): Refund
    {
        $amount = $amount ?? (float) $payment->amount;
        if ($amount <= 0 || $amount > (float) $payment->amount) {
            throw new \InvalidArgumentException('Invalid refund amount');
        }

        return DB::transaction(function () use ($payment, $amount) {
            $refund = Refund::create([
                'company_id' => $payment->company_id,
                'order_id' => $payment->order_id,
                'payment_id' => $payment->id,
                'payment_gateway_id' => $payment->payment_gateway_id ?? $payment->paymentGateway?->id,
                'amount' => $amount,
                'status' => RefundStatus::PENDING,
            ]);

            $config = $payment->payment_gateway_id
                ? CompanyPaymentGateway::where('company_id', $payment->company_id)->where('payment_gateway_id', $payment->payment_gateway_id)->enabled()->first()
                : null;
            $gatewayModel = $payment->payment_gateway_id ? \App\Models\PaymentGateway::find($payment->payment_gateway_id) : null;
            if ($config && $gatewayModel) {
                $gateway = $this->gatewayFactory->make($gatewayModel);
                $result = $gateway->refund($payment, $config, $amount);
                $refund->update([
                    'status' => $result['success'] ? RefundStatus::APPROVED : RefundStatus::FAILED,
                    'provider_refund_id' => $result['refund_id'] ?? null,
                    'response_payload' => $result,
                ]);
            } else {
                $refund->update(['status' => RefundStatus::APPROVED]);
            }

            if ($refund->status === RefundStatus::APPROVED) {
                $payment->update(['status' => Payment::STATUS_REFUNDED]);
                $this->paymentService->recalculateOrderPaymentStatus($payment->order);
            }

            return $refund->fresh();
        });
    }
}
