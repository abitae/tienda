<?php

use App\Enums\PaymentGatewayCode;
use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyPaymentGateway;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentGateway;
use App\Services\Payments\MercadoPagoGatewayService;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    config()->set('services.mercadopago.base_url', 'https://api.mercadopago.com');

    $this->company = Company::create([
        'name' => 'Acme SAC',
        'currency' => 'PEN',
        'timezone' => 'America/Lima',
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'name' => 'Lima Centro',
        'code' => 'LIM',
    ]);

    $this->customer = Customer::create([
        'company_id' => $this->company->id,
        'first_name' => 'Maria',
        'last_name' => 'Lopez',
        'document_type' => 'dni',
        'document_number' => '11111111',
        'email' => 'maria@example.com',
    ]);

    $this->order = Order::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'customer_id' => $this->customer->id,
        'order_number' => 'ORD-100',
        'status' => 'confirmed',
        'payment_status' => 'pending',
        'fulfillment_status' => 'pending',
        'currency' => 'PEN',
        'subtotal' => 100,
        'tax_total' => 18,
        'discount_total' => 0,
        'shipping_cost' => 0,
        'total' => 118,
        'ordered_at' => now(),
    ]);

    $this->gateway = PaymentGateway::create([
        'code' => PaymentGatewayCode::MERCADOPAGO,
        'name' => 'Mercado Pago',
        'is_active' => true,
    ]);

    $this->config = CompanyPaymentGateway::create([
        'company_id' => $this->company->id,
        'payment_gateway_id' => $this->gateway->id,
        'access_token' => 'test-token',
        'is_enabled' => true,
        'is_default' => true,
        'environment' => 'sandbox',
    ]);

    $this->service = app(MercadoPagoGatewayService::class);
});

test('mercado pago checkout creates a real preference payload', function () {
    Http::fake([
        'https://api.mercadopago.com/checkout/preferences' => Http::response([
            'id' => 'pref_123',
            'init_point' => 'https://mp.example/checkout/pref_123',
        ], 201),
    ]);

    $result = $this->service->createCheckout($this->order, $this->config, [
        'payment_intent_id' => 55,
        'return_url' => 'https://app.test/payments/return',
    ]);

    expect($result['success'])->toBeTrue()
        ->and($result['reference'])->toBe('intent:55')
        ->and($result['checkout_url'])->toBe('https://mp.example/checkout/pref_123')
        ->and($result['data']['checkout_id'])->toBe('pref_123');

    Http::assertSent(function ($request) {
        $payload = $request->data();

        return $request->url() === 'https://api.mercadopago.com/checkout/preferences'
            && $payload['external_reference'] === 'intent:55'
            && $payload['metadata']['payment_intent_id'] === 55
            && $payload['items'][0]['unit_price'] === 118.0;
    });
});

test('mercado pago status lookup resolves approved payments by external reference', function () {
    Http::fake([
        'https://api.mercadopago.com/v1/payments/search*' => Http::response([
            'results' => [[
                'id' => 998877,
                'status' => 'approved',
                'external_reference' => 'intent:44',
                'metadata' => ['payment_intent_id' => 44],
            ]],
        ], 200),
    ]);

    $result = $this->service->getPaymentStatus('intent:44', $this->config);

    expect($result['success'])->toBeTrue()
        ->and($result['status'])->toBe('approved')
        ->and($result['provider_payment_id'])->toBe(998877)
        ->and($result['intent_id'])->toBe(44);
});

test('mercado pago webhook fetches payment details and maps approval', function () {
    Http::fake([
        'https://api.mercadopago.com/v1/payments/998877' => Http::response([
            'id' => 998877,
            'status' => 'approved',
            'external_reference' => 'intent:72',
            'metadata' => [
                'company_id' => $this->company->id,
                'payment_intent_id' => 72,
            ],
        ], 200),
    ]);

    $result = $this->service->handleWebhook([], [
        'type' => 'payment',
        'data' => ['id' => 998877],
        'metadata' => ['company_id' => $this->company->id],
    ], $this->gateway);

    expect($result['success'])->toBeTrue()
        ->and($result['action'])->toBe('approve_intent')
        ->and($result['intent_id'])->toBe(72)
        ->and($result['provider_payment_id'])->toBe(998877);
});

test('mercado pago refund hits provider refund endpoint', function () {
    $payment = Payment::create([
        'company_id' => $this->company->id,
        'order_id' => $this->order->id,
        'payment_gateway_id' => $this->gateway->id,
        'amount' => 118,
        'method' => Payment::METHOD_ONLINE_GATEWAY,
        'status' => Payment::STATUS_APPROVED,
        'reference' => 'intent:88',
        'transaction_id' => '998877',
        'paid_at' => now(),
    ]);

    Http::fake([
        'https://api.mercadopago.com/v1/payments/998877/refunds' => Http::response([
            'id' => 'refund_123',
            'status' => 'approved',
        ], 201),
    ]);

    $result = $this->service->refund($payment, $this->config, 20);

    expect($result['success'])->toBeTrue()
        ->and($result['refund_id'])->toBe('refund_123')
        ->and($result['status'])->toBe('approved');

    Http::assertSent(fn ($request) => $request->url() === 'https://api.mercadopago.com/v1/payments/998877/refunds');
});

test('mercado pago sandbox prefers sandbox init point and production prefers init point', function () {
    Http::fake([
        'https://api.mercadopago.com/checkout/preferences' => Http::response([
            'id' => 'pref_env',
            'init_point' => 'https://mp.example/prod',
            'sandbox_init_point' => 'https://mp.example/sandbox',
        ], 201),
    ]);

    $sandbox = $this->service->createCheckout($this->order, $this->config, [
        'payment_intent_id' => 1,
        'return_url' => 'http://localhost/return',
    ]);

    $this->config->environment = 'production';
    $production = $this->service->createCheckout($this->order, $this->config, [
        'payment_intent_id' => 2,
        'return_url' => 'http://localhost/return',
    ]);

    expect($sandbox['checkout_url'])->toBe('https://mp.example/sandbox')
        ->and($sandbox['data']['public_key'])->toBeNull()
        ->and($sandbox['data']['sandbox'])->toBeTrue()
        ->and($production['checkout_url'])->toBe('https://mp.example/prod')
        ->and($production['data']['sandbox'])->toBeFalse();
});

test('mercado pago webhook rejects an invalid signature', function () {
    $this->config->update(['webhook_secret' => 'top-secret']);

    $result = $this->service->handleWebhook([
        'x-signature' => 'ts=1,v1=invalid',
        'x-request-id' => 'req-1',
    ], [
        'type' => 'payment',
        'data' => ['id' => '998877'],
    ], $this->gateway);

    expect($result['success'])->toBeFalse()
        ->and($result['action'])->toBe('reject');
});

test('mercado pago webhook maps rejected payments to fail intent', function () {
    $secret = 'top-secret';
    $this->config->update(['webhook_secret' => $secret]);
    $id = '998877';
    $requestId = 'req-1';
    $ts = '1700000000';
    $hash = hash_hmac('sha256', "id:{$id};request-id:{$requestId};ts:{$ts};", $secret);

    Http::fake([
        'https://api.mercadopago.com/v1/payments/998877' => Http::response([
            'id' => 998877,
            'status' => 'rejected',
            'external_reference' => 'intent:72',
            'transaction_amount' => 118,
            'metadata' => ['payment_intent_id' => 72],
        ], 200),
    ]);

    $result = $this->service->handleWebhook([
        'x-signature' => "ts={$ts},v1={$hash}",
        'x-request-id' => $requestId,
    ], [
        'type' => 'payment',
        'data' => ['id' => $id],
    ], $this->gateway);

    expect($result['success'])->toBeTrue()
        ->and($result['action'])->toBe('fail_intent');
});

test('mercado pago webhook ignores an approved payment with a different amount', function () {
    $intent = \App\Models\PaymentIntent::create([
        'company_id' => $this->company->id,
        'order_id' => $this->order->id,
        'payment_gateway_id' => $this->gateway->id,
        'company_payment_gateway_id' => $this->config->id,
        'currency' => 'PEN',
        'amount' => 10,
        'status' => 'pending',
    ]);

    Http::fake([
        'https://api.mercadopago.com/v1/payments/998877' => Http::response([
            'id' => 998877,
            'status' => 'approved',
            'external_reference' => "intent:{$intent->id}",
            'transaction_amount' => 118,
            'metadata' => ['payment_intent_id' => $intent->id],
        ], 200),
    ]);

    $result = $this->service->handleWebhook([], [
        'type' => 'payment',
        'data' => ['id' => 998877],
    ], $this->gateway);

    expect($result['action'])->toBe('ignore')
        ->and($result['message'])->toBe('Amount mismatch');
});

test('mercado pago create payment charges the order amount for yape', function () {
    Http::fake([
        'https://api.mercadopago.com/v1/payments' => Http::response([
            'id' => 445566,
            'status' => 'approved',
            'external_reference' => 'intent:9',
            'transaction_amount' => 118,
            'status_detail' => 'accredited',
        ], 201),
    ]);

    $result = $this->service->createPayment($this->order, $this->config, [
        'payment_intent_id' => 9,
        'form_data' => [
            'token' => 'yape-token',
            'payment_method_id' => 'yape',
            'payer' => ['email' => 'maria@example.com'],
        ],
    ]);

    expect($result['success'])->toBeTrue()
        ->and($result['status'])->toBe('approved')
        ->and($result['provider_payment_id'])->toBe(445566);

    Http::assertSent(function ($request) {
        $payload = $request->data();

        return $request->url() === 'https://api.mercadopago.com/v1/payments'
            && $payload['transaction_amount'] === 118.0
            && $payload['payment_method_id'] === 'yape'
            && $payload['token'] === 'yape-token'
            && $request->hasHeader('X-Idempotency-Key');
    });
});
