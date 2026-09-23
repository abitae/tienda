<?php

use App\Enums\PaymentGatewayCode;
use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyPaymentGateway;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentGateway;
use App\Models\PaymentIntent;
use App\Services\Payments\IzipayGatewayService;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    config()->set('services.izipay.sandbox_token_url', 'https://sandbox-api-pw.izipay.pe/security/v1/Token/Generate');
    config()->set('services.izipay.production_token_url', 'https://api-pw.izipay.pe/security/v1/Token/Generate');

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
        'order_number' => 'ORD-200',
        'status' => 'pending_payment',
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
        'code' => PaymentGatewayCode::IZIPAY,
        'name' => 'Izipay',
        'is_active' => true,
    ]);

    $this->config = CompanyPaymentGateway::create([
        'company_id' => $this->company->id,
        'payment_gateway_id' => $this->gateway->id,
        'merchant_code' => '4001234',
        'api_key' => 'api-key',
        'hash_key' => 'hash-key',
        'public_key' => 'rsa-key',
        'is_enabled' => true,
        'is_default' => true,
        'environment' => 'sandbox',
    ]);

    $this->service = app(IzipayGatewayService::class);
});

test('izipay checkout requests a session token', function () {
    Http::fake([
        'https://sandbox-api-pw.izipay.pe/security/v1/Token/Generate' => Http::response([
            'response' => ['token' => 'session-token'],
        ], 200),
    ]);

    $result = $this->service->createCheckout($this->order, $this->config);

    expect($result['success'])->toBeTrue()
        ->and($result['reference'])->toBe('ORD-200')
        ->and($result['checkout_url'])->toBeNull()
        ->and($result['data']['session_token'])->toBe('session-token')
        ->and($result['data']['merchant_code'])->toBe('4001234')
        ->and($result['data']['key_rsa'])->toBe('rsa-key')
        ->and($result['data']['sandbox'])->toBeTrue();
});

test('izipay webhook approves only code 00 with a valid signature', function () {
    $intent = PaymentIntent::create([
        'company_id' => $this->company->id,
        'order_id' => $this->order->id,
        'payment_gateway_id' => $this->gateway->id,
        'company_payment_gateway_id' => $this->config->id,
        'provider_reference' => 'ORD-200',
        'currency' => 'PEN',
        'amount' => 118,
        'status' => 'pending',
    ]);

    $payloadHttp = '{"code":"00"}';
    $signature = base64_encode(hash_hmac('sha256', $payloadHttp, 'hash-key', true));

    $approved = $this->service->handleWebhook([], [
        'transactionId' => 'ORD-200',
        'code' => '00',
        'signature' => $signature,
        'payloadHttp' => $payloadHttp,
        'response' => ['order' => ['amount' => 118], 'orderNumber' => 'ORD-200'],
    ], $this->gateway);

    $rejected = $this->service->handleWebhook([], [
        'transactionId' => 'ORD-200',
        'code' => '05',
        'signature' => $signature,
        'payloadHttp' => $payloadHttp,
    ], $this->gateway);

    expect($approved['action'])->toBe('approve_intent')
        ->and($approved['intent_id'])->toBe($intent->id)
        ->and($rejected['action'])->toBe('fail_intent');
});

test('izipay webhook rejects an invalid signature', function () {
    $result = $this->service->handleWebhook([], [
        'transactionId' => 'ORD-200',
        'code' => '00',
        'signature' => 'nope',
        'payloadHttp' => '{"code":"00"}',
    ], $this->gateway);

    expect($result['success'])->toBeFalse()
        ->and($result['action'])->toBe('reject');
});

test('izipay refund is not faked as successful', function () {
    $payment = Payment::create([
        'company_id' => $this->company->id,
        'order_id' => $this->order->id,
        'payment_gateway_id' => $this->gateway->id,
        'amount' => 118,
        'method' => Payment::METHOD_ONLINE_GATEWAY,
        'status' => Payment::STATUS_APPROVED,
        'reference' => 'ORD-200',
        'paid_at' => now(),
    ]);

    $result = $this->service->refund($payment, $this->config);

    expect($result['success'])->toBeFalse()
        ->and($result['refund_id'])->toBeNull();
});
