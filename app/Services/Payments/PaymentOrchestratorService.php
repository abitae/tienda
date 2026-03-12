<?php

namespace App\Services\Payments;

use App\Enums\PaymentIntentStatus;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentIntent;
use App\Services\PaymentService;
use Illuminate\Support\Facades\DB;

class PaymentOrchestratorService
{
    public function __construct(
        private PaymentGatewayResolver $resolver,
        private PaymentGatewayFactory $factory,
        private PaymentService $paymentService
    ) {}

    public function createIntent(Order $order, array $payload = []): PaymentIntent
    {
        $config = $this->resolver->resolveForOrder($order);
        $gateway = $this->factory->make($config->paymentGateway);
        $currency = $order->currency ?? 'PEN';
        $amount = (float) $order->total;

        $intent = DB::transaction(function () use ($order, $config, $currency, $amount) {
            return PaymentIntent::create([
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'order_id' => $order->id,
                'payment_gateway_id' => $config->payment_gateway_id,
                'company_payment_gateway_id' => $config->id,
                'branch_payment_gateway_id' => $payload['branch_payment_gateway_id'] ?? null,
                'currency' => $currency,
                'amount' => $amount,
                'status' => PaymentIntentStatus::PENDING,
            ]);
        });

        $result = $gateway->createCheckout($order, $config, $payload);
        if (!$result['success']) {
            $intent->update([
                'status' => PaymentIntentStatus::FAILED,
                'failed_at' => now(),
                'response_payload' => $result,
            ]);
            throw new \RuntimeException($result['message'] ?? 'Failed to create checkout');
        }

        $intent->update([
            'provider_reference' => $result['reference'] ?? null,
            'provider_checkout_id' => $result['data']['checkout_id'] ?? null,
            'request_payload' => $payload,
            'response_payload' => $result,
            'status' => $result['status'] === 'pending' ? PaymentIntentStatus::PENDING : PaymentIntentStatus::PROCESSING,
        ]);

        return $intent->fresh();
    }

    public function confirmPaymentFromProvider(PaymentIntent $intent, array $providerData): void
    {
        DB::transaction(function () use ($intent, $providerData) {
            $intent->refresh();
            if ($intent->status === PaymentIntentStatus::APPROVED) {
                return;
            }

            $status = $providerData['status'] ?? PaymentIntentStatus::APPROVED;
            $updates = [
                'status' => $status,
                'response_payload' => array_merge($intent->response_payload ?? [], $providerData),
            ];
            if ($status === PaymentIntentStatus::APPROVED) {
                $updates['paid_at'] = now();
            } elseif ($status === PaymentIntentStatus::FAILED) {
                $updates['failed_at'] = now();
            }
            $intent->update($updates);

            if ($status === PaymentIntentStatus::APPROVED) {
                $existing = Payment::where('payment_intent_id', $intent->id)->first();
                if (!$existing) {
                    Payment::create([
                        'company_id' => $intent->company_id,
                        'order_id' => $intent->order_id,
                        'payment_intent_id' => $intent->id,
                        'payment_gateway_id' => $intent->payment_gateway_id,
                        'amount' => $intent->amount,
                        'method' => Payment::METHOD_ONLINE_GATEWAY,
                        'status' => Payment::STATUS_APPROVED,
                        'reference' => $intent->provider_reference,
                        'transaction_id' => $providerData['provider_payment_id'] ?? $intent->provider_payment_id,
                        'paid_at' => now(),
                    ]);
                }
                $this->paymentService->recalculateOrderPaymentStatus($intent->order);
            }
        });
    }
}
