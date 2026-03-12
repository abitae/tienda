<?php

namespace App\Services\Payments;

use App\Contracts\Payments\PaymentGatewayInterface;
use App\Models\Order;
use App\Models\Payment;
use App\Models\CompanyPaymentGateway;
use App\Models\PaymentGateway;

class IzipayGatewayService implements PaymentGatewayInterface
{
    public function createPaymentIntent(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        if (empty($config->api_key) || empty($config->merchant_code) || empty($config->hash_key)) {
            return ['success' => false, 'reference' => null, 'status' => 'failed', 'checkout_url' => null, 'data' => [], 'message' => 'Izipay credentials not configured'];
        }

        // TODO: Izipay API - create form/session
        return [
            'success' => true,
            'reference' => 'izipay_' . uniqid(),
            'status' => 'processing',
            'checkout_url' => null,
            'data' => ['order_id' => $order->id],
            'message' => null,
        ];
    }

    public function createCheckout(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        if (empty($config->api_key) || empty($config->merchant_code) || empty($config->hash_key)) {
            return ['success' => false, 'reference' => null, 'status' => 'failed', 'checkout_url' => null, 'data' => [], 'message' => 'Izipay credentials not configured'];
        }

        // TODO: Izipay form / redirect URL
        return [
            'success' => true,
            'reference' => 'izipay_checkout_' . uniqid(),
            'status' => 'pending',
            'checkout_url' => null,
            'data' => ['order_id' => $order->id],
            'message' => null,
        ];
    }

    public function getPaymentStatus(string $reference, CompanyPaymentGateway $config): array
    {
        if (empty($config->api_key)) {
            return ['success' => false, 'status' => 'unknown', 'reference' => $reference, 'data' => [], 'message' => 'Izipay not configured'];
        }

        // TODO: Izipay get transaction status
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

        $hashKey = $config->hash_key;
        if ($hashKey && !$this->verifyIzipaySignature($headers, $payload, $hashKey)) {
            return ['success' => false, 'action' => 'reject', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => 'Invalid signature'];
        }

        $reference = $payload['transactionId'] ?? $payload['reference'] ?? null;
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
        if (empty($config->api_key)) {
            return ['success' => false, 'refund_id' => null, 'status' => 'failed', 'data' => [], 'message' => 'Izipay not configured'];
        }

        $amount = $amount ?? (float) $payment->amount;
        // TODO: Izipay refund
        return [
            'success' => true,
            'refund_id' => 'izipay_refund_' . uniqid(),
            'status' => 'approved',
            'data' => [],
            'message' => null,
        ];
    }

    private function resolveConfigFromWebhook(array $payload, PaymentGateway $gateway): ?CompanyPaymentGateway
    {
        $companyId = $payload['metadata']['company_id'] ?? $payload['companyId'] ?? null;
        if ($companyId) {
            return CompanyPaymentGateway::where('payment_gateway_id', $gateway->id)
                ->where('company_id', $companyId)
                ->enabled()
                ->first();
        }
        return CompanyPaymentGateway::where('payment_gateway_id', $gateway->id)->enabled()->first();
    }

    private function verifyIzipaySignature(array $headers, array $payload, string $hashKey): bool
    {
        $received = $headers['X-Izipay-Signature'] ?? $headers['x-izipay-signature'] ?? null;
        if (!$received) {
            return false;
        }
        $body = is_string($payload) ? $payload : json_encode($payload);
        $expected = hash_hmac('sha256', $body, $hashKey);
        return hash_equals($expected, $received);
    }
}
