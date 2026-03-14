<?php

namespace App\Services\Payments;

use App\Enums\PaymentIntentStatus;
use App\Enums\PaymentWebhookStatus;
use App\Models\PaymentGateway;
use App\Models\PaymentIntent;
use App\Models\PaymentWebhook;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PaymentWebhookService
{
    public function __construct(
        private PaymentGatewayFactory $factory,
        private PaymentOrchestratorService $orchestrator
    ) {}

    public function receive(string $gatewayCode, array $headers, array $payload): void
    {
        $gateway = PaymentGateway::where('code', $gatewayCode)->first();
        if (!$gateway) {
            Log::warning("Payment webhook: unknown gateway {$gatewayCode}");
            return;
        }

        $webhook = PaymentWebhook::create([
            'payment_gateway_id' => $gateway->id,
            'provider_event' => $payload['type'] ?? $payload['event'] ?? $payload['action'] ?? 'unknown',
            'provider_reference' => $payload['data']['id'] ?? $payload['id'] ?? null,
            'headers' => $headers,
            'payload' => $payload,
            'status' => PaymentWebhookStatus::RECEIVED,
        ]);

        try {
            $implementation = $this->factory->make($gateway);
            $result = $implementation->handleWebhook($headers, $payload, $gateway);

            if (!$result['success']) {
                $webhook->update([
                    'status' => PaymentWebhookStatus::FAILED,
                    'error_message' => $result['message'] ?? 'Webhook handling failed',
                    'processed_at' => now(),
                ]);
                return;
            }

            $companyId = null;
            $intent = ! empty($result['intent_id'])
                ? PaymentIntent::find($result['intent_id'])
                : PaymentIntent::where('provider_reference', $result['reference'] ?? null)
                    ->orWhere('provider_payment_id', $result['provider_payment_id'] ?? $result['reference'] ?? null)
                    ->latest('id')
                    ->first();

            if ($intent) {
                $companyId = $intent->company_id;
            }

            $action = $result['action'] ?? 'ignore';
            if ($intent && $action === 'approve_intent') {
                $this->orchestrator->confirmPaymentFromProvider($intent, [
                    'status' => PaymentIntentStatus::APPROVED,
                    'provider_payment_id' => $result['provider_payment_id'] ?? $result['data']['id'] ?? $result['reference'] ?? null,
                    'provider_reference' => $result['reference'] ?? null,
                    'provider_event' => $webhook->provider_event,
                    'provider_status' => $result['provider_status'] ?? null,
                    'decline_code' => $result['decline_code'] ?? null,
                    'merchant_message' => $result['merchant_message'] ?? null,
                    'user_message' => $result['user_message'] ?? null,
                    'webhook_received_at' => now()->toIso8601String(),
                    'provider_payload' => $result['data'] ?? [],
                ]);
            }

            if ($intent && $action === 'fail_intent') {
                $intent->update([
                    'status' => PaymentIntentStatus::FAILED,
                    'failed_at' => now(),
                    'provider_event' => $webhook->provider_event,
                    'provider_status' => $result['provider_status'] ?? ($result['status'] ?? PaymentIntentStatus::FAILED),
                    'decline_code' => $result['decline_code'] ?? $intent->decline_code,
                    'merchant_message' => $result['merchant_message'] ?? $result['message'] ?? $intent->merchant_message,
                    'user_message' => $result['user_message'] ?? $intent->user_message,
                    'last_webhook_at' => now(),
                    'provider_payment_id' => $result['provider_payment_id'] ?? $intent->provider_payment_id,
                    'response_payload' => array_merge($intent->response_payload ?? [], [
                        'provider_event' => $webhook->provider_event,
                        'last_webhook' => $result['data'] ?? [],
                        'provider_status' => $result['status'] ?? PaymentIntentStatus::FAILED,
                        'message' => $result['message'] ?? null,
                    ]),
                ]);
            }

            if ($intent && $action === 'cancel_intent') {
                $intent->update([
                    'status' => PaymentIntentStatus::CANCELLED,
                    'cancelled_at' => now(),
                    'provider_event' => $webhook->provider_event,
                    'provider_status' => $result['provider_status'] ?? ($result['status'] ?? PaymentIntentStatus::CANCELLED),
                    'decline_code' => $result['decline_code'] ?? $intent->decline_code,
                    'merchant_message' => $result['merchant_message'] ?? $result['message'] ?? $intent->merchant_message,
                    'user_message' => $result['user_message'] ?? $intent->user_message,
                    'last_webhook_at' => now(),
                    'response_payload' => array_merge($intent->response_payload ?? [], [
                        'provider_event' => $webhook->provider_event,
                        'last_webhook' => $result['data'] ?? [],
                        'provider_status' => $result['status'] ?? PaymentIntentStatus::CANCELLED,
                        'message' => $result['message'] ?? null,
                    ]),
                ]);
            }

            $webhook->update([
                'status' => PaymentWebhookStatus::PROCESSED,
                'processed_at' => now(),
                'company_id' => $companyId,
            ]);
        } catch (\Throwable $e) {
            Log::error('Payment webhook processing failed', ['webhook_id' => $webhook->id, 'exception' => $e->getMessage()]);
            $webhook->update([
                'status' => PaymentWebhookStatus::FAILED,
                'error_message' => $e->getMessage(),
                'processed_at' => now(),
            ]);
        }
    }
}
