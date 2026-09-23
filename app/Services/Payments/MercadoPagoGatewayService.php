<?php

namespace App\Services\Payments;

use App\Contracts\Payments\PaymentGatewayInterface;
use App\Enums\PaymentIntentStatus;
use App\Models\CompanyPaymentGateway;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentGateway;
use App\Models\PaymentIntent;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class MercadoPagoGatewayService implements PaymentGatewayInterface
{
    public function createPaymentIntent(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        return $this->createCheckout($order, $config, $payload);
    }

    public function createCheckout(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        if (empty($config->access_token)) {
            return $this->failure('Mercado Pago credentials not configured');
        }

        $externalReference = $this->externalReference($order, $payload);
        $preference = [
            'external_reference' => $externalReference,
            'metadata' => [
                'company_id' => $order->company_id,
                'order_id' => $order->id,
                'payment_intent_id' => $payload['payment_intent_id'] ?? null,
            ],
            'items' => $this->preferenceItems($order),
            'payer' => [
                'name' => trim(($order->customer?->first_name ?? '') . ' ' . ($order->customer?->last_name ?? '')) ?: null,
                'email' => $order->customer?->email,
            ],
            'statement_descriptor' => str($order->company?->name ?? 'Tienda')->limit(13)->value(),
        ];

        $notificationUrl = $config->webhook_url ?: route('webhooks.mercadopago');
        if ($this->isPublicUrl($notificationUrl)) {
            $preference['notification_url'] = $notificationUrl;
        }

        $backUrls = Arr::where([
            'success' => $payload['return_url'] ?? null,
            'pending' => $payload['return_url'] ?? null,
            'failure' => $payload['return_url'] ?? null,
        ], fn ($value) => filled($value));
        if ($backUrls !== []) {
            $preference['back_urls'] = $backUrls;
            $successUrl = $backUrls['success'] ?? null;
            if (is_string($successUrl) && $this->isPublicUrl($successUrl)) {
                $preference['auto_return'] = 'approved';
            }
        }

        $response = $this->client($config->access_token)->post('/checkout/preferences', $preference);

        if ($response->failed()) {
            return $this->failure(
                $response->json('message', 'Mercado Pago checkout creation failed'),
                ['response' => $response->json()]
            );
        }

        $data = $response->json();
        $sandbox = ($config->environment ?? 'sandbox') !== 'production';
        $checkoutUrl = $sandbox
            ? ($data['sandbox_init_point'] ?? $data['init_point'] ?? null)
            : ($data['init_point'] ?? $data['sandbox_init_point'] ?? null);

        return [
            'success' => true,
            'reference' => $externalReference,
            'status' => PaymentIntentStatus::PENDING,
            'checkout_url' => $checkoutUrl,
            'data' => [
                'checkout_id' => $data['id'] ?? null,
                'preference_id' => $data['id'] ?? null,
                'init_point' => $checkoutUrl,
                'public_key' => $config->public_key,
                'sandbox' => $sandbox,
            ],
            'message' => null,
        ];
    }

    public function createPayment(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        if (empty($config->access_token)) {
            return $this->failure('Mercado Pago credentials not configured');
        }

        $formData = is_array($payload['form_data'] ?? null) ? $payload['form_data'] : [];
        $paymentMethodId = is_string($formData['payment_method_id'] ?? null)
            ? strtolower($formData['payment_method_id'])
            : null;
        $paymentToken = is_string($formData['token'] ?? null) ? $formData['token'] : null;
        $isYape = $paymentMethodId === 'yape';
        $currency = strtoupper((string) ($order->currency ?: 'PEN'));

        if ($isYape && $currency !== 'PEN') {
            return $this->failure('Yape solo esta disponible para cobros en soles (PEN).');
        }

        if ($isYape && ($paymentToken === null || $paymentToken === '')) {
            return $this->failure('El token de Yape es obligatorio.');
        }

        if (! $isYape && ($paymentToken === null || $paymentToken === '')) {
            return $this->failure('El token de pago es obligatorio.');
        }

        $payer = is_array($formData['payer'] ?? null) ? $formData['payer'] : [];
        $payerEmail = is_string($payer['email'] ?? null) && $payer['email'] !== ''
            ? $payer['email']
            : $order->customer?->email;
        $externalReference = $this->externalReference($order, $payload);

        $body = array_filter([
            'transaction_amount' => round((float) $order->total, 2),
            'description' => "Pedido {$order->order_number}",
            'external_reference' => $externalReference,
            'statement_descriptor' => str($order->company?->name ?? 'Tienda')->limit(13)->value(),
            'token' => $paymentToken,
            'payment_method_id' => $paymentMethodId,
            'issuer_id' => $isYape ? null : ($formData['issuer_id'] ?? null),
            'installments' => $isYape ? 1 : (int) ($formData['installments'] ?? 1),
            'payer' => array_filter([
                'email' => $payerEmail,
                'identification' => is_array($payer['identification'] ?? null) ? $payer['identification'] : null,
            ], static fn ($value) => $value !== null),
            'metadata' => [
                'company_id' => $order->company_id,
                'order_id' => $order->id,
                'payment_intent_id' => $payload['payment_intent_id'] ?? null,
            ],
        ], static fn ($value) => $value !== null);

        $notificationUrl = $config->webhook_url ?: route('webhooks.mercadopago');
        if ($this->isPublicUrl($notificationUrl)) {
            $body['notification_url'] = $notificationUrl;
        }

        $response = $this->client($config->access_token)
            ->withHeaders(['X-Idempotency-Key' => (string) Str::uuid()])
            ->post('/v1/payments', $body);

        if ($response->failed()) {
            return $this->failure(
                $response->json('message', 'Mercado Pago payment creation failed'),
                ['response' => $response->json()]
            );
        }

        $payment = $response->json();
        $amount = isset($payment['transaction_amount']) ? (float) $payment['transaction_amount'] : (float) $order->total;
        if (round(abs($amount - (float) $order->total), 2) > 0.01) {
            return $this->failure('El monto del pago no coincide con el pedido.', ['response' => $payment]);
        }

        $mappedStatus = $this->mapProviderStatus($payment['status'] ?? null);

        return [
            'success' => true,
            'reference' => $payment['external_reference'] ?? $externalReference,
            'status' => $mappedStatus,
            'checkout_url' => null,
            'provider_payment_id' => $payment['id'] ?? null,
            'data' => $payment,
            'message' => is_string($payment['status_detail'] ?? null) ? $payment['status_detail'] : null,
        ];
    }

    public function getPaymentStatus(string $reference, CompanyPaymentGateway $config): array
    {
        if (empty($config->access_token)) {
            return ['success' => false, 'status' => 'unknown', 'reference' => $reference, 'data' => [], 'message' => 'Mercado Pago not configured'];
        }

        $response = $this->client($config->access_token)->get('/v1/payments/search', [
            'external_reference' => $reference,
            'sort' => 'date_created',
            'criteria' => 'desc',
            'limit' => 1,
        ]);

        if ($response->failed()) {
            return [
                'success' => false,
                'status' => 'unknown',
                'reference' => $reference,
                'data' => ['response' => $response->json()],
                'message' => $response->json('message', 'Mercado Pago status lookup failed'),
            ];
        }

        $results = $response->json('results', []);
        $payment = is_array($results) && count($results) > 0 ? $results[0] : null;
        if (! is_array($payment)) {
            return [
                'success' => true,
                'status' => PaymentIntentStatus::PENDING,
                'reference' => $reference,
                'data' => [],
                'message' => null,
            ];
        }

        return [
            'success' => true,
            'status' => $this->mapProviderStatus($payment['status'] ?? null),
            'reference' => $payment['external_reference'] ?? $reference,
            'provider_payment_id' => $payment['id'] ?? null,
            'intent_id' => $this->extractIntentId($payment['external_reference'] ?? null, $payment['metadata']['payment_intent_id'] ?? null),
            'data' => $payment,
            'message' => null,
        ];
    }

    public function handleWebhook(array $headers, array $payload, PaymentGateway $gateway): array
    {
        $config = $this->resolveConfigFromWebhook($payload, $gateway);
        if (! $config) {
            return ['success' => false, 'action' => 'ignore', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => 'Company config not found'];
        }

        $secret = $config->webhook_secret;
        if ($secret && ! $this->verifyMercadoPagoSignature($headers, $payload, $secret)) {
            return ['success' => false, 'action' => 'reject', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => 'Invalid signature'];
        }

        $topic = $payload['type'] ?? $payload['topic'] ?? null;
        $paymentId = $payload['data']['id'] ?? $payload['resource']['id'] ?? $payload['id'] ?? null;
        if ($topic !== 'payment' || empty($paymentId)) {
            return ['success' => true, 'action' => 'ignore', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => null];
        }

        $response = $this->client($config->access_token)->get("/v1/payments/{$paymentId}");
        if ($response->failed()) {
            return ['success' => false, 'action' => 'ignore', 'reference' => null, 'intent_id' => null, 'data' => ['response' => $response->json()], 'message' => 'Unable to fetch payment details'];
        }

        $payment = $response->json();
        $mappedStatus = $this->mapProviderStatus($payment['status'] ?? null);
        $intentId = $this->extractIntentId($payment['external_reference'] ?? null, $payment['metadata']['payment_intent_id'] ?? null);
        $action = match ($mappedStatus) {
            PaymentIntentStatus::APPROVED => 'approve_intent',
            PaymentIntentStatus::FAILED => 'fail_intent',
            PaymentIntentStatus::CANCELLED => 'cancel_intent',
            default => 'ignore',
        };

        if ($action === 'approve_intent' && ! $this->amountMatchesOrder($payment, $intentId)) {
            $action = 'ignore';
        }

        return [
            'success' => true,
            'action' => $action,
            'reference' => $payment['external_reference'] ?? null,
            'intent_id' => $intentId,
            'provider_payment_id' => $payment['id'] ?? null,
            'provider_status' => $payment['status'] ?? null,
            'data' => $payment,
            'message' => $action === 'ignore' && $mappedStatus === PaymentIntentStatus::APPROVED
                ? 'Amount mismatch'
                : null,
        ];
    }

    public function refund(Payment $payment, CompanyPaymentGateway $config, ?float $amount = null): array
    {
        if (empty($config->access_token)) {
            return ['success' => false, 'refund_id' => null, 'status' => 'failed', 'data' => [], 'message' => 'Mercado Pago not configured'];
        }

        $providerPaymentId = $payment->transaction_id ?: $payment->reference;
        if (! $providerPaymentId) {
            return ['success' => false, 'refund_id' => null, 'status' => 'failed', 'data' => [], 'message' => 'Payment transaction reference missing'];
        }

        $response = $this->client($config->access_token)->post("/v1/payments/{$providerPaymentId}/refunds", [
            'amount' => round((float) ($amount ?? $payment->amount), 2),
        ]);

        if ($response->failed()) {
            return [
                'success' => false,
                'refund_id' => null,
                'status' => 'failed',
                'data' => ['response' => $response->json()],
                'message' => $response->json('message', 'Mercado Pago refund failed'),
            ];
        }

        $data = $response->json();

        return [
            'success' => true,
            'refund_id' => $data['id'] ?? null,
            'status' => $this->mapRefundStatus($data['status'] ?? null),
            'data' => $data,
            'message' => null,
        ];
    }

    private function resolveConfigFromWebhook(array $payload, PaymentGateway $gateway): ?CompanyPaymentGateway
    {
        $companyId = $payload['metadata']['company_id']
            ?? $payload['data']['metadata']['company_id']
            ?? $payload['resource']['metadata']['company_id']
            ?? null;

        return CompanyPaymentGateway::query()
            ->where('payment_gateway_id', $gateway->id)
            ->when($companyId, fn ($query) => $query->where('company_id', $companyId))
            ->enabled()
            ->first();
    }

    private function verifyMercadoPagoSignature(array $headers, array $payload, string $secret): bool
    {
        $signature = $this->headerValue($headers, 'x-signature');
        $requestId = $this->headerValue($headers, 'x-request-id');
        $dataId = $payload['data']['id'] ?? $payload['data_id'] ?? $payload['id'] ?? null;

        if (! is_string($signature) || $signature === '' || $dataId === null || $dataId === '') {
            return false;
        }

        $parts = [];
        foreach (explode(',', $signature) as $part) {
            [$key, $value] = array_pad(explode('=', trim($part), 2), 2, '');
            $parts[trim($key)] = trim($value);
        }

        $ts = $parts['ts'] ?? null;
        $hash = $parts['v1'] ?? null;
        if ($ts === null || $ts === '' || $hash === null || $hash === '') {
            return false;
        }

        $manifest = 'id:'.$dataId.';request-id:'.($requestId ?? '').';ts:'.$ts.';';
        $expected = hash_hmac('sha256', $manifest, $secret);

        return hash_equals($expected, $hash);
    }

    private function headerValue(array $headers, string $name): ?string
    {
        foreach ($headers as $key => $value) {
            if (strtolower((string) $key) !== $name) {
                continue;
            }

            if (is_array($value)) {
                $value = $value[0] ?? null;
            }

            return is_string($value) && $value !== '' ? $value : null;
        }

        return null;
    }

    private function amountMatchesOrder(array $payment, ?int $intentId): bool
    {
        if (! isset($payment['transaction_amount']) || ! $intentId) {
            return true;
        }

        $intent = PaymentIntent::query()->find($intentId);
        if (! $intent) {
            return true;
        }

        return round(abs((float) $payment['transaction_amount'] - (float) $intent->amount), 2) <= 0.01;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function preferenceItems(Order $order): array
    {
        $order->loadMissing('orderItems');
        $currency = strtoupper($order->currency ?? 'PEN');

        if ($order->orderItems->isEmpty()) {
            return [[
                'id' => (string) $order->id,
                'title' => "Pedido {$order->order_number}",
                'description' => $order->notes ?: "Pedido {$order->order_number}",
                'quantity' => 1,
                'currency_id' => $currency,
                'unit_price' => round((float) $order->total, 2),
            ]];
        }

        return $order->orderItems->map(fn ($item) => [
            'id' => (string) ($item->product_id ?: $item->id),
            'title' => $item->product_name ?: "Pedido {$order->order_number}",
            'quantity' => max(1, (int) $item->quantity),
            'currency_id' => $currency,
            'unit_price' => round((float) $item->unit_price, 2),
        ])->values()->all();
    }

    private function isPublicUrl(string $url): bool
    {
        $host = parse_url($url, PHP_URL_HOST);

        if (! is_string($host) || $host === '') {
            return false;
        }

        $host = strtolower($host);

        if ($host === 'localhost' || str_ends_with($host, '.local') || str_ends_with($host, '.test')) {
            return false;
        }

        if (filter_var($host, FILTER_VALIDATE_IP)) {
            return filter_var(
                $host,
                FILTER_VALIDATE_IP,
                FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
            ) !== false;
        }

        return str_contains($host, '.');
    }

    private function client(string $accessToken): PendingRequest
    {
        return Http::baseUrl(rtrim((string) config('services.mercadopago.base_url', 'https://api.mercadopago.com'), '/'))
            ->acceptJson()
            ->asJson()
            ->timeout((int) config('services.mercadopago.timeout', 15))
            ->withToken($accessToken);
    }

    private function externalReference(Order $order, array $payload): string
    {
        $intentId = $payload['payment_intent_id'] ?? null;
        if ($intentId) {
            return "intent:{$intentId}";
        }

        return "order:{$order->id}";
    }

    private function extractIntentId(mixed $externalReference, mixed $metadataIntentId): ?int
    {
        if (is_numeric($metadataIntentId)) {
            return (int) $metadataIntentId;
        }

        if (! is_string($externalReference)) {
            return null;
        }

        if (str_starts_with($externalReference, 'intent:')) {
            $id = substr($externalReference, 7);

            return is_numeric($id) ? (int) $id : null;
        }

        return null;
    }

    private function mapProviderStatus(?string $status): string
    {
        return match ($status) {
            'approved' => PaymentIntentStatus::APPROVED,
            'authorized', 'in_process', 'in_mediation' => PaymentIntentStatus::PROCESSING,
            'cancelled' => PaymentIntentStatus::CANCELLED,
            'refunded', 'charged_back' => PaymentIntentStatus::REFUNDED,
            'rejected' => PaymentIntentStatus::FAILED,
            default => PaymentIntentStatus::PENDING,
        };
    }

    private function mapRefundStatus(?string $status): string
    {
        return match ($status) {
            'approved', 'refunded' => 'approved',
            'rejected', 'failed', 'cancelled' => 'failed',
            default => 'pending',
        };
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
