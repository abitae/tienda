<?php

namespace App\Services\Payments;

use App\Contracts\Payments\PaymentGatewayInterface;
use App\Models\Order;
use App\Models\Payment;
use App\Models\CompanyPaymentGateway;
use App\Models\PaymentGateway;

class CulqiGatewayService implements PaymentGatewayInterface
{
    public function createPaymentIntent(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        $publicKey = $config->public_key;
        $secretKey = $config->secret_key;
        if (empty($secretKey) || empty($publicKey)) {
            return ['success' => false, 'reference' => null, 'status' => 'failed', 'checkout_url' => null, 'data' => [], 'message' => 'Culqi credentials not configured'];
        }

        // TODO: integrate with Culqi API (create charge/intent) using $order->total, $order->currency, $order->id
        // For now return structure for redirect/checkout flow
        return [
            'success' => true,
            'reference' => 'culqi_' . uniqid(),
            'status' => 'processing',
            'checkout_url' => null,
            'data' => ['order_id' => $order->id],
            'message' => null,
        ];
    }

    public function createCheckout(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        $publicKey = $config->public_key;
        $secretKey = $config->secret_key;
        if (empty($secretKey) || empty($publicKey)) {
            return ['success' => false, 'reference' => null, 'status' => 'failed', 'checkout_url' => null, 'data' => [], 'message' => 'Culqi credentials not configured'];
        }

        // TODO: Culqi Checkout / Cargo - create session and return checkout_url
        return [
            'success' => true,
            'reference' => 'culqi_checkout_' . uniqid(),
            'status' => 'pending',
            'checkout_url' => null,
            'data' => ['order_id' => $order->id],
            'message' => null,
        ];
    }

    public function getPaymentStatus(string $reference, CompanyPaymentGateway $config): array
    {
        if (empty($config->secret_key)) {
            return ['success' => false, 'status' => 'unknown', 'reference' => $reference, 'data' => [], 'message' => 'Culqi not configured'];
        }

        // TODO: GET charge/intent from Culqi API by reference
        return [
            'success' => true,
            'status' => 'pending',
            'reference' => $reference,
            'data' => [],
            'message' => null,
        ];
    }

    public function handleWebhook(array $headers, array $payload, PaymentGateway $gateway): array
    {
        $config = $this->resolveConfigFromWebhook($payload, $gateway);
        if (!$config) {
            return ['success' => false, 'action' => 'ignore', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => 'Company config not found'];
        }

        $webhookSecret = $config->webhook_secret;
        if ($webhookSecret && !$this->verifyCulqiSignature($headers, $payload, $webhookSecret)) {
            return ['success' => false, 'action' => 'reject', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => 'Invalid signature'];
        }

        // TODO: map Culqi event to action (e.g. charge.succeeded -> approve_intent)
        $reference = $payload['data']['id'] ?? $payload['id'] ?? null;
        return [
            'success' => true,
            'action' => 'approve_intent',
            'reference' => $reference,
            'intent_id' => null,
            'data' => $payload,
            'message' => null,
        ];
    }

    public function refund(Payment $payment, CompanyPaymentGateway $config, ?float $amount = null): array
    {
        if (empty($config->secret_key)) {
            return ['success' => false, 'refund_id' => null, 'status' => 'failed', 'data' => [], 'message' => 'Culqi not configured'];
        }

        $amount = $amount ?? (float) $payment->amount;
        // TODO: Culqi refund API
        return [
            'success' => true,
            'refund_id' => 'culqi_refund_' . uniqid(),
            'status' => 'approved',
            'data' => [],
            'message' => null,
        ];
    }

    private function resolveConfigFromWebhook(array $payload, PaymentGateway $gateway): ?CompanyPaymentGateway
    {
        $companyId = $payload['metadata']['company_id'] ?? $payload['company_id'] ?? null;
        if ($companyId) {
            return CompanyPaymentGateway::where('payment_gateway_id', $gateway->id)
                ->where('company_id', $companyId)
                ->enabled()
                ->first();
        }
        return CompanyPaymentGateway::where('payment_gateway_id', $gateway->id)->enabled()->first();
    }

    private function verifyCulqiSignature(array $headers, array $payload, string $secret): bool
    {
        $signature = $headers['Culqi-Signature'] ?? $headers['culqi-signature'] ?? null;
        if (!$signature) {
            return false;
        }
        $body = is_string($payload) ? $payload : json_encode($payload);
        $expected = hash_hmac('sha256', $body, $secret);
        return hash_equals($expected, $signature);
    }
}
