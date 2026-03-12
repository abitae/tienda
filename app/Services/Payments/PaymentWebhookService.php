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
            'provider_event' => $payload['type'] ?? $payload['action'] ?? 'unknown',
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

            if (($result['action'] ?? '') === 'approve_intent' && !empty($result['reference'])) {
                $intent = PaymentIntent::where('provider_reference', $result['reference'])->first();
                if ($intent) {
                    $this->orchestrator->confirmPaymentFromProvider($intent, [
                        'status' => PaymentIntentStatus::APPROVED,
                        'provider_payment_id' => $result['data']['payment_id'] ?? $result['reference'],
                    ]);
                }
            }

            $webhook->update([
                'status' => PaymentWebhookStatus::PROCESSED,
                'processed_at' => now(),
                'company_id' => $webhook->company_id,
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
