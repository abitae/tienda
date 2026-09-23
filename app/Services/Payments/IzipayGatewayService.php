<?php

namespace App\Services\Payments;

use App\Contracts\Payments\PaymentGatewayInterface;
use App\Enums\PaymentIntentStatus;
use App\Models\CompanyPaymentGateway;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentGateway;
use App\Models\PaymentIntent;
use Illuminate\Support\Facades\Http;

class IzipayGatewayService implements PaymentGatewayInterface
{
    public function createPaymentIntent(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        return $this->createCheckout($order, $config, $payload);
    }

    public function createCheckout(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        if (empty($config->api_key) || empty($config->merchant_code)) {
            return $this->failure('Izipay credentials not configured');
        }

        $sandbox = ($config->environment ?? 'sandbox') !== 'production';
        $url = $sandbox
            ? (string) config('services.izipay.sandbox_token_url')
            : (string) config('services.izipay.production_token_url');
        $transactionId = $order->order_number;
        $amount = number_format((float) $order->total, 2, '.', '');

        $response = Http::withBasicAuth($config->merchant_code, $config->api_key)
            ->acceptJson()
            ->asJson()
            ->timeout((int) config('services.izipay.timeout', 15))
            ->post($url, [
                'requestSource' => 'ECOMMERCE',
                'merchantCode' => $config->merchant_code,
                'orderNumber' => $transactionId,
                'publicKey' => $config->public_key,
                'amount' => $amount,
            ]);

        if ($response->failed()) {
            return $this->failure(
                $response->json('message', 'Izipay session token failed'),
                ['response' => $response->json()]
            );
        }

        $token = $response->json('response.token') ?? $response->json('token');
        if (! is_string($token) || $token === '') {
            return $this->failure('Izipay no devolvio un token de sesion.', ['response' => $response->json()]);
        }

        return [
            'success' => true,
            'reference' => $transactionId,
            'status' => PaymentIntentStatus::PENDING,
            'checkout_url' => null,
            'data' => [
                'checkout_id' => $transactionId,
                'session_token' => $token,
                'merchant_code' => $config->merchant_code,
                'transaction_id' => $transactionId,
                'key_rsa' => $config->public_key,
                'sandbox' => $sandbox,
                'order_number' => $transactionId,
                'amount' => $amount,
                'currency' => strtoupper($order->currency ?: 'PEN'),
            ],
            'message' => null,
        ];
    }

    public function getPaymentStatus(string $reference, CompanyPaymentGateway $config): array
    {
        if (empty($config->api_key)) {
            return ['success' => false, 'status' => 'unknown', 'reference' => $reference, 'data' => [], 'message' => 'Izipay not configured'];
        }

        $intent = PaymentIntent::query()->where('provider_reference', $reference)->latest('id')->first();

        return [
            'success' => true,
            'status' => $intent?->status ?? PaymentIntentStatus::PENDING,
            'reference' => $reference,
            'data' => [],
            'message' => null,
        ];
    }

    public function handleWebhook(array $headers, array $payload, PaymentGateway $gateway): array
    {
        $transactionId = (string) ($payload['transactionId'] ?? '');
        $config = $this->resolveConfig($payload, $gateway, $transactionId);
        if (! $config) {
            return ['success' => false, 'action' => 'ignore', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => 'Company config not found'];
        }

        if (! $this->verifyIzipaySignature($payload, $config->hash_key)) {
            return ['success' => false, 'action' => 'reject', 'reference' => $transactionId !== '' ? $transactionId : null, 'intent_id' => null, 'data' => $payload, 'message' => 'Invalid signature'];
        }

        if ($transactionId === '') {
            return ['success' => true, 'action' => 'ignore', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => null];
        }

        $intent = PaymentIntent::query()->where('provider_reference', $transactionId)->latest('id')->first();
        $code = (string) ($payload['code'] ?? '');
        $response = is_array($payload['response'] ?? null) ? $payload['response'] : [];
        $amount = isset($response['order']['amount']) ? (float) $response['order']['amount'] : null;
        $approved = $code === '00';

        if ($approved && $intent && $amount !== null && round(abs($amount - (float) $intent->amount), 2) > 0.01) {
            return [
                'success' => true,
                'action' => 'ignore',
                'reference' => $transactionId,
                'intent_id' => $intent->id,
                'data' => $payload,
                'message' => 'Amount mismatch',
            ];
        }

        return [
            'success' => true,
            'action' => $approved ? 'approve_intent' : 'fail_intent',
            'reference' => $transactionId,
            'intent_id' => $intent?->id,
            'provider_payment_id' => is_string($response['orderNumber'] ?? null) ? $response['orderNumber'] : $transactionId,
            'provider_status' => $code,
            'data' => $payload,
            'message' => $approved ? null : 'Izipay rechazo el pago',
        ];
    }

    public function refund(Payment $payment, CompanyPaymentGateway $config, ?float $amount = null): array
    {
        return [
            'success' => false,
            'refund_id' => null,
            'status' => 'failed',
            'data' => [],
            'message' => 'Izipay refunds are not supported',
        ];
    }

    private function resolveConfig(array $payload, PaymentGateway $gateway, string $transactionId): ?CompanyPaymentGateway
    {
        $intent = $transactionId !== ''
            ? PaymentIntent::query()->where('provider_reference', $transactionId)->latest('id')->first()
            : null;

        return CompanyPaymentGateway::query()
            ->where('payment_gateway_id', $gateway->id)
            ->when($intent, fn ($query) => $query->where('company_id', $intent->company_id))
            ->enabled()
            ->orderByDesc('is_default')
            ->first();
    }

    private function verifyIzipaySignature(array $payload, ?string $hashKey): bool
    {
        if ($hashKey === null || $hashKey === '') {
            return ! app()->isProduction();
        }

        $signature = $payload['signature'] ?? null;
        $payloadHttp = $payload['payloadHttp'] ?? null;

        if (! is_string($signature) || ! is_string($payloadHttp) || $signature === '' || $payloadHttp === '') {
            return false;
        }

        $expected = base64_encode(hash_hmac('sha256', $payloadHttp, $hashKey, true));

        return hash_equals($expected, $signature);
    }

    private function failure(string $message, array $data = []): array
    {
        return [
            'success' => false,
            'reference' => null,
            'status' => 'failed',
            'checkout_url' => null,
            'data' => $data,
            'message' => $message,
        ];
    }
}
