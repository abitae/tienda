<?php

namespace App\Services\Payments;

use App\Contracts\Payments\PaymentGatewayInterface;
use App\Enums\PaymentIntentStatus;
use App\Models\CompanyPaymentGateway;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentGateway;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Http;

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
        $response = $this->client($config->access_token)->post('/checkout/preferences', [
            'external_reference' => $externalReference,
            'notification_url' => $config->webhook_url ?: route('webhooks.mercadopago'),
            'metadata' => [
                'company_id' => $order->company_id,
                'order_id' => $order->id,
                'payment_intent_id' => $payload['payment_intent_id'] ?? null,
            ],
            'items' => [[
                'id' => (string) $order->id,
                'title' => "Pedido {$order->order_number}",
                'description' => $order->notes ?: "Pedido {$order->order_number}",
                'quantity' => 1,
                'currency_id' => strtoupper($order->currency ?? 'PEN'),
                'unit_price' => round((float) $order->total, 2),
            ]],
            'payer' => [
                'name' => trim(($order->customer?->first_name ?? '') . ' ' . ($order->customer?->last_name ?? '')) ?: null,
                'email' => $order->customer?->email,
            ],
            'back_urls' => Arr::where([
                'success' => $payload['return_url'] ?? null,
                'pending' => $payload['return_url'] ?? null,
                'failure' => $payload['return_url'] ?? null,
            ], fn ($value) => filled($value)),
            'auto_return' => 'approved',
            'statement_descriptor' => str($order->company?->name ?? 'Tienda')->limit(13)->value(),
        ]);

        if ($response->failed()) {
            return $this->failure(
                $response->json('message', 'Mercado Pago checkout creation failed'),
                ['response' => $response->json()]
            );
        }

        $data = $response->json();
        $checkoutUrl = $data['init_point'] ?? $data['sandbox_init_point'] ?? null;

        return [
            'success' => true,
            'reference' => $externalReference,
            'status' => PaymentIntentStatus::PENDING,
            'checkout_url' => $checkoutUrl,
            'data' => [
                'checkout_id' => $data['id'] ?? null,
                'preference_id' => $data['id'] ?? null,
                'init_point' => $checkoutUrl,
            ],
            'message' => null,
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

        return [
            'success' => true,
            'action' => $mappedStatus === PaymentIntentStatus::APPROVED ? 'approve_intent' : 'ignore',
            'reference' => $payment['external_reference'] ?? null,
            'intent_id' => $this->extractIntentId($payment['external_reference'] ?? null, $payment['metadata']['payment_intent_id'] ?? null),
            'provider_payment_id' => $payment['id'] ?? null,
            'data' => $payment,
            'message' => null,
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
        $signature = $headers['X-Signature'] ?? $headers['x-signature'] ?? null;
        if (! $signature) {
            return false;
        }

        $body = is_string($payload) ? $payload : json_encode($payload);
        $expected = 'sha256=' . hash_hmac('sha256', $body, $secret);

        return hash_equals($expected, $signature);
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
