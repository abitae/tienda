<?php

namespace App\Services\Payments;

use App\Contracts\Payments\PaymentGatewayInterface;
use App\Enums\PaymentIntentStatus;
use App\Models\CompanyPaymentGateway;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentGateway;
use Culqi\Error\CulqiException;
use Culqi\Error\UnhandledError;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

class CulqiGatewayService implements PaymentGatewayInterface
{
    public function __construct(
        private CulqiSdkFactory $sdkFactory
    ) {}

    public function createPaymentIntent(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        return $this->createCheckout($order, $config, $payload);
    }

    public function createCheckout(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        if (empty($config->secret_key) || empty($config->public_key)) {
            return $this->failure('Culqi credentials not configured');
        }

        $extraConfig = $this->normalizeExtraConfig($config);
        $expiresAt = now()->addDay();
        $providerReference = $this->providerReference($order, $payload);
        $orderPayload = [
            'amount' => $this->amountInCents((float) $order->total),
            'currency_code' => strtoupper($extraConfig['currency'] ?? $order->currency ?? 'PEN'),
            'description' => "Pedido {$order->order_number}",
            'order_number' => $providerReference,
            'client_details' => Arr::where([
                'first_name' => $order->customer?->first_name,
                'last_name' => $order->customer?->last_name,
                'email' => $order->customer?->email,
                'phone_number' => $this->normalizePhone($order->customer?->phone),
            ], fn ($value) => filled($value)),
            'expiration_date' => $expiresAt->unix(),
            'metadata' => [
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'order_id' => $order->id,
                'payment_intent_id' => $payload['payment_intent_id'] ?? null,
                'provider_reference' => $providerReference,
            ],
        ];

        try {
            $data = $this->sdkToArray($this->sdkFactory->make($config->secret_key)->Orders->create($orderPayload));
        } catch (\Throwable $exception) {
            return $this->sdkFailure($exception, 'Culqi checkout creation failed', $orderPayload);
        }

        $providerOrderId = $data['id'] ?? null;
        if (! is_string($providerOrderId) || $providerOrderId === '') {
            return $this->failure('Culqi did not return an order id', [
                'request' => $orderPayload,
                'response' => $data,
            ]);
        }

        return [
            'success' => true,
            'reference' => $providerOrderId,
            'status' => PaymentIntentStatus::PENDING,
            'checkout_url' => null,
            'data' => [
                'checkout_id' => $providerOrderId,
                'order_id' => $providerOrderId,
                'provider_reference' => $providerReference,
                'checkout_mode' => 'culqi_checkout',
                'culqi' => [
                    'script_url' => config('services.culqi.checkout_script_url'),
                    'public_key' => $config->public_key,
                    'settings' => [
                        'title' => $extraConfig['commerce_name'] ?: ($order->company?->name ?? 'Tienda Virtual'),
                        'currency' => strtoupper($extraConfig['currency'] ?? $order->currency ?? 'PEN'),
                        'amount' => $this->amountInCents((float) $order->total),
                        'order' => $providerOrderId,
                        'xculqirsaid' => $extraConfig['rsa_id'],
                        'rsapublickey' => $extraConfig['rsa_public_key'],
                    ],
                    'options' => [
                        'lang' => 'auto',
                        'modal' => ! (bool) ($extraConfig['embed_checkout'] ?? true),
                        'paymentMethods' => $this->paymentMethods($extraConfig['payment_methods']),
                        'paymentMethodsSort' => $this->paymentMethodsSort($extraConfig['payment_methods']),
                        'installments' => (bool) ($extraConfig['installments_enabled'] ?? false),
                        'installmentsMax' => (int) ($extraConfig['installments_max'] ?? 0),
                    ],
                    'client' => [
                        'email' => $order->customer?->email,
                    ],
                    'appearance' => $this->checkoutAppearance($extraConfig),
                    'embed' => (bool) ($extraConfig['embed_checkout'] ?? true),
                ],
                'response' => $data,
            ],
            'message' => null,
        ];
    }

    public function getPaymentStatus(string $reference, CompanyPaymentGateway $config): array
    {
        if (empty($config->secret_key)) {
            return [
                'success' => false,
                'status' => PaymentIntentStatus::PENDING,
                'reference' => $reference,
                'data' => [],
                'message' => 'Culqi not configured',
            ];
        }

        $reference = trim($reference);
        if ($reference === '') {
            return [
                'success' => false,
                'status' => PaymentIntentStatus::PENDING,
                'reference' => null,
                'data' => [],
                'message' => 'Missing Culqi reference',
            ];
        }

        [, $kind] = $this->statusEndpoint($reference);

        try {
            $data = $this->sdkToArray($this->fetchResource($config->secret_key, $reference, $kind));
        } catch (\Throwable $exception) {
            $errorPayload = $this->sdkExceptionPayload($exception);

            return [
                'success' => false,
                'status' => PaymentIntentStatus::PENDING,
                'reference' => $reference,
                'data' => ['response' => $errorPayload],
                'message' => $errorPayload['merchant_message']
                    ?? $errorPayload['user_message']
                    ?? $errorPayload['message']
                    ?? 'Culqi status lookup failed',
            ];
        }

        $intentId = $data['metadata']['payment_intent_id'] ?? null;

        return [
            'success' => true,
            'status' => $kind === 'charge'
                ? $this->mapChargeStatus($data['outcome']['type'] ?? null, $data['paid'] ?? null)
                : $this->mapOrderStatus($data['state'] ?? null),
            'reference' => $reference,
            'provider_payment_id' => $kind === 'charge' ? ($data['id'] ?? null) : null,
            'intent_id' => is_numeric($intentId) ? (int) $intentId : null,
            ...$this->extractDiagnostics($data, $kind),
            'data' => $data,
            'message' => null,
        ];
    }

    public function handleWebhook(array $headers, array $payload, PaymentGateway $gateway): array
    {
        $config = $this->resolveConfigFromWebhook($payload, $gateway);
        if (! $config) {
            return ['success' => false, 'action' => 'ignore', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => 'Company config not found'];
        }

        $event = $this->webhookEvent($payload);
        $providerId = $payload['data']['id'] ?? $payload['id'] ?? null;
        if (! is_string($providerId) || $providerId === '') {
            return ['success' => true, 'action' => 'ignore', 'reference' => null, 'intent_id' => null, 'data' => $payload, 'message' => null];
        }

        if (Str::contains($event, 'charge')) {
            try {
                $charge = $this->sdkToArray($this->sdkFactory->make($config->secret_key)->Charges->get($providerId));
            } catch (\Throwable $exception) {
                return [
                    'success' => false,
                    'action' => 'ignore',
                    'reference' => $providerId,
                    'intent_id' => null,
                    'data' => ['response' => $this->sdkExceptionPayload($exception)],
                    'message' => 'Unable to fetch Culqi charge details',
                ];
            }

            $status = $this->mapChargeStatus($charge['outcome']['type'] ?? null, $charge['paid'] ?? null);
            $intentId = $charge['metadata']['payment_intent_id'] ?? null;

            return [
                'success' => true,
                'action' => $this->actionFromStatus($status),
                'reference' => $providerId,
                'intent_id' => is_numeric($intentId) ? (int) $intentId : null,
                'provider_payment_id' => $charge['id'] ?? null,
                'status' => $status,
                ...$this->extractDiagnostics($charge, 'charge'),
                'data' => $charge,
                'message' => $charge['outcome']['merchant_message'] ?? null,
            ];
        }

        if (Str::contains($event, 'order')) {
            try {
                $order = $this->sdkToArray($this->sdkFactory->make($config->secret_key)->Orders->get($providerId));
            } catch (\Throwable $exception) {
                return [
                    'success' => false,
                    'action' => 'ignore',
                    'reference' => $providerId,
                    'intent_id' => null,
                    'data' => ['response' => $this->sdkExceptionPayload($exception)],
                    'message' => 'Unable to fetch Culqi order details',
                ];
            }

            $status = $this->mapOrderStatus($order['state'] ?? null);
            $intentId = $order['metadata']['payment_intent_id'] ?? null;

            return [
                'success' => true,
                'action' => $this->actionFromStatus($status),
                'reference' => $providerId,
                'intent_id' => is_numeric($intentId) ? (int) $intentId : null,
                'status' => $status,
                ...$this->extractDiagnostics($order, 'order'),
                'data' => $order,
                'message' => null,
            ];
        }

        return [
            'success' => true,
            'action' => 'ignore',
            'reference' => $providerId,
            'intent_id' => null,
            'data' => $payload,
            'message' => null,
        ];
    }

    public function refund(Payment $payment, CompanyPaymentGateway $config, ?float $amount = null): array
    {
        return [
            'success' => false,
            'refund_id' => null,
            'status' => 'failed',
            'data' => [],
            'message' => 'Culqi refunds are not implemented yet',
        ];
    }

    public function createCharge(Order $order, CompanyPaymentGateway $config, array $payload = []): array
    {
        if (empty($config->secret_key)) {
            return $this->failure('Culqi credentials not configured');
        }

        $tokenId = $payload['token_id'] ?? null;
        if (! is_string($tokenId) || $tokenId === '') {
            return $this->failure('Missing Culqi token');
        }

        $intentId = $payload['payment_intent_id'] ?? null;
        $chargePayload = [
            'amount' => $this->amountInCents((float) $order->total),
            'currency_code' => strtoupper($order->currency ?? 'PEN'),
            'email' => $order->customer?->email,
            'source_id' => $tokenId,
            'description' => "Pedido {$order->order_number}",
            'capture' => true,
            'antifraud_details' => $this->buildAntifraudDetails($order),
            'metadata' => [
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'order_id' => $order->id,
                'payment_intent_id' => $intentId,
            ],
        ];

        if (isset($payload['installments']) && is_numeric($payload['installments'])) {
            $chargePayload['installments'] = max(0, (int) $payload['installments']);
        }

        try {
            $data = $this->sdkToArray($this->sdkFactory->make($config->secret_key)->Charges->create($chargePayload));
        } catch (\Throwable $exception) {
            return $this->sdkFailure($exception, 'Culqi charge failed', $chargePayload);
        }

        $status = $this->mapChargeStatus($data['outcome']['type'] ?? null, $data['paid'] ?? null);

        return [
            'success' => true,
            'reference' => $data['order_id'] ?? ($data['metadata']['provider_reference'] ?? null),
            'status' => $status === PaymentIntentStatus::APPROVED ? PaymentIntentStatus::PROCESSING : $status,
            'checkout_url' => null,
            ...$this->extractDiagnostics($data, 'charge'),
            'data' => $data,
            'message' => $data['outcome']['merchant_message'] ?? null,
            'provider_payment_id' => $data['id'] ?? null,
        ];
    }

    private function normalizeExtraConfig(CompanyPaymentGateway $config): array
    {
        $extraConfig = is_array($config->extra_config) ? $config->extra_config : [];

        return array_merge([
            'integration_mode' => 'checkout',
            'currency' => 'PEN',
            'payment_methods' => ['cards', 'yape', 'pagoefectivo'],
            'installments_enabled' => false,
            'installments_max' => 0,
            'commerce_name' => null,
            'success_url' => null,
            'pending_url' => null,
            'rsa_id' => null,
            'rsa_public_key' => null,
            'embed_checkout' => true,
            'appearance' => [
                'theme' => 'default',
                'menu_type' => 'sidebar',
                'button_card_pay_text' => null,
                'logo_url' => null,
                'show_culqi_logo' => true,
                'show_banner' => true,
                'show_tool_bar_amount' => true,
                'show_email' => true,
            ],
        ], $extraConfig);
    }

    private function paymentMethods(mixed $methods): array
    {
        $methods = array_values(array_unique(array_filter((array) $methods, fn ($value) => is_string($value) && $value !== '')));

        return [
            'tarjeta' => in_array('cards', $methods, true),
            'yape' => in_array('yape', $methods, true),
            'billetera' => false,
            'bancaMovil' => in_array('pagoefectivo', $methods, true),
            'agente' => in_array('pagoefectivo', $methods, true),
            'cuotealo' => false,
        ];
    }

    private function paymentMethodsSort(mixed $methods): array
    {
        $map = [
            'cards' => 'tarjeta',
            'yape' => 'yape',
            'pagoefectivo' => 'bancaMovil',
        ];

        return array_values(array_filter(array_map(
            fn ($value) => $map[$value] ?? null,
            array_values(array_unique(array_filter((array) $methods, fn ($value) => is_string($value) && $value !== '')))
        )));
    }

    private function checkoutAppearance(array $extraConfig): array
    {
        $appearance = is_array($extraConfig['appearance'] ?? null) ? $extraConfig['appearance'] : [];

        return Arr::where([
            'theme' => $appearance['theme'] ?? 'default',
            'menuType' => $appearance['menu_type'] ?? 'sidebar',
            'hiddenCulqiLogo' => isset($appearance['show_culqi_logo']) ? ! (bool) $appearance['show_culqi_logo'] : null,
            'hiddenBanner' => isset($appearance['show_banner']) ? ! (bool) $appearance['show_banner'] : null,
            'hiddenToolBarAmount' => isset($appearance['show_tool_bar_amount']) ? ! (bool) $appearance['show_tool_bar_amount'] : null,
            'hiddenEmail' => isset($appearance['show_email']) ? ! (bool) $appearance['show_email'] : null,
            'buttonCardPayText' => $appearance['button_card_pay_text'] ?? null,
            'logo' => $appearance['logo_url'] ?? null,
        ], fn ($value) => $value !== null && $value !== '');
    }

    private function providerReference(Order $order, array $payload): string
    {
        $intentId = $payload['payment_intent_id'] ?? null;

        return $intentId ? "intent:{$intentId}" : "order:{$order->id}";
    }

    private function amountInCents(float $amount): int
    {
        return (int) round($amount * 100, 0, PHP_ROUND_HALF_UP);
    }

    private function normalizePhone(?string $value): ?string
    {
        if (! filled($value)) {
            return null;
        }

        $digits = preg_replace('/\D+/', '', (string) $value) ?: null;
        if (! $digits) {
            return null;
        }

        return str_starts_with($digits, '51') ? $digits : '51' . $digits;
    }

    private function buildAntifraudDetails(Order $order): array
    {
        return Arr::where([
            'first_name' => $order->customer?->first_name,
            'last_name' => $order->customer?->last_name,
            'email' => $order->customer?->email,
            'phone_number' => $this->normalizePhone($order->customer?->phone),
            'country_code' => 'PE',
            'address' => $order->shipping_address_text ?: $order->billing_address_text,
        ], fn ($value) => filled($value));
    }

    private function fetchResource(string $secretKey, string $reference, string $kind): mixed
    {
        $sdk = $this->sdkFactory->make($secretKey);

        return $kind === 'charge'
            ? $sdk->Charges->get($reference)
            : $sdk->Orders->get($reference);
    }

    private function resolveConfigFromWebhook(array $payload, PaymentGateway $gateway): ?CompanyPaymentGateway
    {
        $companyId = $payload['data']['metadata']['company_id']
            ?? $payload['metadata']['company_id']
            ?? $payload['company_id']
            ?? null;

        return CompanyPaymentGateway::query()
            ->where('payment_gateway_id', $gateway->id)
            ->when($companyId, fn ($query) => $query->where('company_id', $companyId))
            ->enabled()
            ->first();
    }

    private function webhookEvent(array $payload): string
    {
        $event = $payload['type']
            ?? $payload['event']
            ?? $payload['object']
            ?? $payload['data']['object']
            ?? 'unknown';

        return strtolower((string) $event);
    }

    private function statusEndpoint(string $reference): array
    {
        if (str_starts_with($reference, 'chr_')) {
            return ["/charges/{$reference}", 'charge'];
        }

        return ["/orders/{$reference}", 'order'];
    }

    private function mapOrderStatus(?string $status): string
    {
        return match (strtolower((string) $status)) {
            'paid' => PaymentIntentStatus::APPROVED,
            'expired', 'cancelled' => PaymentIntentStatus::CANCELLED,
            'deleted', 'failed' => PaymentIntentStatus::FAILED,
            default => PaymentIntentStatus::PENDING,
        };
    }

    private function mapChargeStatus(mixed $outcomeType, mixed $paid): string
    {
        if ($paid === true) {
            return PaymentIntentStatus::APPROVED;
        }

        return match (strtolower((string) $outcomeType)) {
            'venta_exitosa', 'successful_sale' => PaymentIntentStatus::APPROVED,
            'espera', 'pending' => PaymentIntentStatus::PROCESSING,
            'anulada', 'failed_sale', 'rejected', 'declined' => PaymentIntentStatus::FAILED,
            'expired', 'cancelled' => PaymentIntentStatus::CANCELLED,
            default => PaymentIntentStatus::PENDING,
        };
    }

    private function actionFromStatus(string $status): string
    {
        return match ($status) {
            PaymentIntentStatus::APPROVED => 'approve_intent',
            PaymentIntentStatus::FAILED => 'fail_intent',
            PaymentIntentStatus::CANCELLED, PaymentIntentStatus::EXPIRED => 'cancel_intent',
            default => 'ignore',
        };
    }

    private function extractDiagnostics(array $payload, string $kind): array
    {
        $outcome = is_array($payload['outcome'] ?? null) ? $payload['outcome'] : [];

        return [
            'provider_status' => $kind === 'charge'
                ? ($outcome['type'] ?? ($payload['paid'] === true ? 'paid' : null))
                : ($payload['state'] ?? null),
            'decline_code' => $outcome['code'] ?? $payload['decline_code'] ?? null,
            'merchant_message' => $outcome['merchant_message'] ?? $payload['merchant_message'] ?? null,
            'user_message' => $outcome['user_message'] ?? $payload['user_message'] ?? null,
        ];
    }

    private function sdkToArray(mixed $data): array
    {
        if (is_array($data)) {
            return $data;
        }

        if (is_object($data)) {
            return json_decode(json_encode($data, JSON_THROW_ON_ERROR), true, 512, JSON_THROW_ON_ERROR);
        }

        if (is_string($data)) {
            $decoded = json_decode($data, true);

            return is_array($decoded) ? $decoded : ['message' => $data];
        }

        return [];
    }

    private function sdkFailure(\Throwable $exception, string $fallbackMessage, array $request): array
    {
        $response = $this->sdkExceptionPayload($exception);

        return $this->failure(
            $response['merchant_message']
                ?? $response['user_message']
                ?? $response['message']
                ?? $fallbackMessage,
            [
                'request' => $request,
                'response' => $response,
            ]
        );
    }

    private function sdkExceptionPayload(\Throwable $exception): array
    {
        if ($exception instanceof UnhandledError || $exception instanceof CulqiException) {
            $decoded = json_decode($exception->getMessage(), true);

            return is_array($decoded)
                ? $decoded
                : ['message' => $exception->getMessage()];
        }

        return ['message' => $exception->getMessage()];
    }

    private function failure(string $message, array $data = []): array
    {
        return [
            'success' => false,
            'reference' => null,
            'status' => PaymentIntentStatus::FAILED,
            'checkout_url' => null,
            'data' => $data,
            'message' => $message,
        ];
    }
}
