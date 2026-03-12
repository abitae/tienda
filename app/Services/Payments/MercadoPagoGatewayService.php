<?php

namespace App\Services\Payments;

use App\Contracts\Payments\PaymentGatewayInterface;
use App\Models\Order;
use App\Models\Payment;
use App\Models\CompanyPaymentGateway;
use App\Models\PaymentGateway;

class MercadoPagoGatewayService implements PaymentGatewayInterface
{
    public function createPaymentIntent(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        if (empty($config->access_token)) {
            return ['success' => false, 'reference' => null, 'status' => 'failed', 'checkout_url' => null, 'data' => [], 'message' => 'Mercado Pago credentials not configured'];
        }

        // TODO: Mercado Pago Preferencias / Payment creation
        return [
            'success' => true,
            'reference' => 'mp_' . uniqid(),
            'status' => 'processing',
            'checkout_url' => null,
            'data' => ['order_id' => $order->id],
            'message' => null,
        ];
    }

    public function createCheckout(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        if (empty($config->access_token)) {
            return ['success' => false, 'reference' => null, 'status' => 'failed', 'checkout_url' => null, 'data' => [], 'message' => 'Mercado Pago credentials not configured'];
        }

        // TODO: MP Preferencias init_point (checkout_url)
        return [
            'success' => true,
            'reference' => 'mp_checkout_' . uniqid(),
            'status' => 'pending',
            'checkout_url' => null,
            'data' => ['order_id' => $order->id],
            'message' => null,
        ];
    }

    public function getPaymentStatus(string $reference, CompanyPaymentGateway $config): array
    {
        if (empty($config->access_token)) {
            return ['success' => false, 'status' => 'unknown', 'reference' => $reference, 'data' => [], 'message' => 'Mercado Pago not configured'];
        }

        // TODO: GET /v1/payments/{id} from MP API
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

        $secret = $config->webhook_secret;
        if ($secret && !$this->verifyMercadoPagoSignature($headers, $payload, $secret)) {
            return ['success' => false, 'action' => 'reject', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => 'Invalid signature'];
        }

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
        if (empty($config->access_token)) {
            return ['success' => false, 'refund_id' => null, 'status' => 'failed', 'data' => [], 'message' => 'Mercado Pago not configured'];
        }

        $amount = $amount ?? (float) $payment->amount;
        // TODO: MP refund API
        return [
            'success' => true,
            'refund_id' => 'mp_refund_' . uniqid(),
            'status' => 'approved',
            'data' => [],
            'message' => null,
        ];
    }

    private function resolveConfigFromWebhook(array $payload, PaymentGateway $gateway): ?CompanyPaymentGateway
    {
        $data = $payload['data'] ?? [];
        $id = $data['id'] ?? $payload['id'] ?? null;
        if (!$id) {
            return CompanyPaymentGateway::where('payment_gateway_id', $gateway->id)->enabled()->first();
        }
        $companyId = $payload['metadata']['company_id'] ?? null;
        if ($companyId) {
            return CompanyPaymentGateway::where('payment_gateway_id', $gateway->id)
                ->where('company_id', $companyId)
                ->enabled()
                ->first();
        }
        return CompanyPaymentGateway::where('payment_gateway_id', $gateway->id)->enabled()->first();
    }

    private function verifyMercadoPagoSignature(array $headers, array $payload, string $secret): bool
    {
        $signature = $headers['X-Signature'] ?? $headers['x-signature'] ?? null;
        if (!$signature) {
            return false;
        }
        $body = is_string($payload) ? $payload : json_encode($payload);
        $expected = 'sha256=' . hash_hmac('sha256', $body, $secret);
        return hash_equals($expected, $signature);
    }
}
