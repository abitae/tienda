<?php

namespace App\Services\Payments;

use App\Enums\PaymentIntentStatus;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentIntent;
use App\Services\PaymentService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentOrchestratorService
{
    public function __construct(
        private PaymentGatewayResolver $resolver,
        private PaymentGatewayFactory $factory,
        private PaymentService $paymentService
    ) {}

    public function createIntent(Order $order, array $payload = []): PaymentIntent
    {
        if ($order->status !== Order::STATUS_PENDING_PAYMENT) {
            throw ValidationException::withMessages([
                'order' => ['Only orders pending payment can generate a checkout intent.'],
            ]);
        }

        if ($order->status === Order::STATUS_CANCELLED || $order->cancelled_at !== null) {
            throw ValidationException::withMessages([
                'order' => ['Cancelled orders cannot generate a checkout intent.'],
            ]);
        }

        $gatewayCode = isset($payload['payment_method']) ? (string) $payload['payment_method'] : null;
        $config = $this->resolver->resolveForOrder($order, $gatewayCode);
        $companyConfig = $config->companyPaymentGateway;
        $companyConfig->loadMissing('paymentGateway');
        $gateway = $this->factory->make($companyConfig->paymentGateway);
        $currency = $order->currency ?? 'PEN';
        $amount = (float) $order->total;
        $branchPaymentGatewayId = $config->branchPaymentGatewayId ?? $payload['branch_payment_gateway_id'] ?? null;

        $intent = DB::transaction(function () use ($order, $config, $currency, $amount, $branchPaymentGatewayId) {
            $order->paymentIntents()
                ->whereIn('status', [PaymentIntentStatus::PENDING, PaymentIntentStatus::PROCESSING])
                ->update([
                    'status' => PaymentIntentStatus::CANCELLED,
                    'cancelled_at' => now(),
                ]);

            return PaymentIntent::create([
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'order_id' => $order->id,
                'payment_gateway_id' => $config->getPaymentGatewayId(),
                'company_payment_gateway_id' => $config->getCompanyPaymentGatewayId(),
                'branch_payment_gateway_id' => $branchPaymentGatewayId,
                'currency' => $currency,
                'amount' => $amount,
                'status' => PaymentIntentStatus::PENDING,
                'expires_at' => now()->addDay(),
            ]);
        });

        $providerPayload = array_merge($payload, ['payment_intent_id' => $intent->id]);
        $result = $gateway->createCheckout($order, $companyConfig, $providerPayload);

        if (! $result['success']) {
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
                'provider_payment_id' => $providerData['provider_payment_id'] ?? $intent->provider_payment_id,
                'provider_event' => $providerData['provider_event'] ?? $intent->provider_event,
                'provider_status' => $providerData['provider_status'] ?? $intent->provider_status,
                'decline_code' => $providerData['decline_code'] ?? $intent->decline_code,
                'merchant_message' => $providerData['merchant_message'] ?? $intent->merchant_message,
                'user_message' => $providerData['user_message'] ?? $intent->user_message,
                'last_webhook_at' => isset($providerData['webhook_received_at']) ? now() : $intent->last_webhook_at,
            ];

            if ($status === PaymentIntentStatus::APPROVED) {
                $updates['paid_at'] = now();
            } elseif ($status === PaymentIntentStatus::FAILED) {
                $updates['failed_at'] = now();
            } elseif ($status === PaymentIntentStatus::CANCELLED) {
                $updates['cancelled_at'] = now();
            }

            $intent->update($updates);

            if ($status !== PaymentIntentStatus::APPROVED) {
                return;
            }

            $existing = Payment::where('payment_intent_id', $intent->id)->first();
            if (! $existing) {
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

            $this->paymentService->finalizeGatewayPayment($intent->order);
        });
    }
}
