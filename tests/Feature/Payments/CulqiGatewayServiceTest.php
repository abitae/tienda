<?php

use App\Enums\PaymentGatewayCode;
use App\Enums\PaymentIntentStatus;
use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyPaymentGateway;
use App\Models\Customer;
use App\Models\Order;
use App\Models\PaymentGateway;
use App\Models\PaymentIntent;
use App\Services\Payments\CulqiGatewayService;
use App\Services\Payments\CulqiSdkFactory;

beforeEach(function () {
    config()->set('services.culqi.checkout_script_url', 'https://js.culqi.com/checkout-js');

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
        'phone' => '999999999',
    ]);

    $this->order = Order::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'customer_id' => $this->customer->id,
        'order_number' => 'ORD-100',
        'status' => Order::STATUS_PENDING_PAYMENT,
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
        'code' => PaymentGatewayCode::CULQI,
        'name' => 'Culqi',
        'is_active' => true,
    ]);

    $this->config = CompanyPaymentGateway::create([
        'company_id' => $this->company->id,
        'payment_gateway_id' => $this->gateway->id,
        'public_key' => 'pk_test_culqi',
        'secret_key' => 'sk_test_culqi',
        'webhook_url' => 'https://app.test/api/v1/public/webhooks/culqi',
        'is_enabled' => true,
        'is_default' => true,
        'environment' => 'sandbox',
        'extra_config' => [
            'integration_mode' => 'checkout',
            'currency' => 'PEN',
            'payment_methods' => ['cards', 'yape', 'pagoefectivo'],
            'commerce_name' => 'Acme Shop',
            'rsa_id' => 'rsa_test_123',
            'rsa_public_key' => '-----BEGIN PUBLIC KEY-----test',
        ],
    ]);

    $this->ordersResource = new class
    {
        public array $createdPayloads = [];

        public array $getResponses = [];

        public function create(array $payload): object
        {
            $this->createdPayloads[] = $payload;

            return (object) [
                'id' => 'ord_test_123',
                'state' => 'pending',
            ];
        }

        public function get(string $id): object
        {
            return (object) ($this->getResponses[$id] ?? []);
        }
    };

    $this->chargesResource = new class
    {
        public array $createdPayloads = [];

        public array $getResponses = [];

        public function create(array $payload): object
        {
            $this->createdPayloads[] = $payload;

            return (object) [
                'id' => 'chr_test_123',
                'paid' => true,
                'outcome' => (object) [
                    'type' => 'venta_exitosa',
                    'merchant_message' => 'Cobro aceptado',
                ],
                'source' => (object) ['type' => 'card'],
            ];
        }

        public function get(string $id): object
        {
            return (object) ($this->getResponses[$id] ?? []);
        }
    };

    $sdk = new class($this->ordersResource, $this->chargesResource)
    {
        public function __construct(
            public object $Orders,
            public object $Charges
        ) {}
    };

    $factory = \Mockery::mock(CulqiSdkFactory::class);
    $factory->shouldReceive('make')->andReturn($sdk);
    app()->instance(CulqiSdkFactory::class, $factory);

    $this->service = app(CulqiGatewayService::class);
});

test('culqi checkout creates remote order payload and returns public checkout config', function () {
    $result = $this->service->createCheckout($this->order->fresh(['customer', 'company']), $this->config, [
        'payment_intent_id' => 55,
    ]);

    expect($result['success'])->toBeTrue()
        ->and($result['reference'])->toBe('ord_test_123')
        ->and($result['status'])->toBe(PaymentIntentStatus::PENDING)
        ->and($result['data']['culqi']['public_key'])->toBe('pk_test_culqi')
        ->and($result['data']['culqi']['settings']['order'])->toBe('ord_test_123');

    expect($this->ordersResource->createdPayloads)->toHaveCount(1);

    $payload = $this->ordersResource->createdPayloads[0];

    expect($payload['amount'])->toBe(11800)
        ->and($payload['currency_code'])->toBe('PEN')
        ->and($payload['metadata']['payment_intent_id'])->toBe(55)
        ->and(isset($payload['confirm']))->toBeFalse();
});

test('culqi charge consumes token and returns processing result for webhook confirmation', function () {
    $result = $this->service->createCharge($this->order->fresh(['customer', 'company']), $this->config, [
        'payment_intent_id' => 55,
        'token_id' => 'tkn_test_123',
        'installments' => 0,
    ]);

    expect($result['success'])->toBeTrue()
        ->and($result['provider_payment_id'])->toBe('chr_test_123')
        ->and($result['status'])->toBe(PaymentIntentStatus::PROCESSING);

    expect($this->chargesResource->createdPayloads)->toHaveCount(1);

    $payload = $this->chargesResource->createdPayloads[0];

    expect($payload['source_id'])->toBe('tkn_test_123')
        ->and($payload['capture'])->toBeTrue()
        ->and($payload['antifraud_details']['email'])->toBe('maria@example.com')
        ->and($payload['metadata']['payment_intent_id'])->toBe(55);
});

test('culqi webhook approves a pending order through charge status changed', function () {
    $intent = PaymentIntent::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'order_id' => $this->order->id,
        'payment_gateway_id' => $this->gateway->id,
        'company_payment_gateway_id' => $this->config->id,
        'currency' => 'PEN',
        'amount' => 118,
        'status' => PaymentIntentStatus::PROCESSING,
        'provider_reference' => 'ord_test_123',
        'provider_payment_id' => 'chr_test_123',
    ]);

    $this->chargesResource->getResponses['chr_test_123'] = [
        'id' => 'chr_test_123',
        'paid' => true,
        'outcome' => [
            'type' => 'venta_exitosa',
            'merchant_message' => 'Cobro aceptado',
        ],
        'metadata' => [
            'company_id' => $this->company->id,
            'payment_intent_id' => $intent->id,
        ],
    ];

    $this->postJson('/api/v1/webhooks/culqi', [
        'event' => 'charge.status.changed',
        'data' => [
            'id' => 'chr_test_123',
        ],
    ])->assertOk();

    expect($intent->fresh()->status)->toBe(PaymentIntentStatus::APPROVED)
        ->and($this->order->fresh()->status)->toBe(Order::STATUS_CONFIRMED)
        ->and($this->order->fresh()->payment_status)->toBe(Order::PAYMENT_STATUS_PAID);
});

test('culqi webhook stores decline diagnostics when charge is rejected', function () {
    $intent = PaymentIntent::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'order_id' => $this->order->id,
        'payment_gateway_id' => $this->gateway->id,
        'company_payment_gateway_id' => $this->config->id,
        'currency' => 'PEN',
        'amount' => 118,
        'status' => PaymentIntentStatus::PROCESSING,
        'provider_reference' => 'ord_test_123',
        'provider_payment_id' => 'chr_test_declined',
    ]);

    $this->chargesResource->getResponses['chr_test_declined'] = [
        'id' => 'chr_test_declined',
        'paid' => false,
        'outcome' => [
            'type' => 'declined',
            'code' => 'card_declined',
            'merchant_message' => 'La tarjeta fue rechazada',
            'user_message' => 'Tu banco rechazo la operacion',
        ],
        'metadata' => [
            'company_id' => $this->company->id,
            'payment_intent_id' => $intent->id,
        ],
    ];

    $this->postJson('/api/v1/webhooks/culqi', [
        'event' => 'charge.status.changed',
        'data' => [
            'id' => 'chr_test_declined',
        ],
    ])->assertOk();

    $intent->refresh();

    expect($intent->status)->toBe(PaymentIntentStatus::FAILED)
        ->and($intent->decline_code)->toBe('card_declined')
        ->and($intent->merchant_message)->toBe('La tarjeta fue rechazada')
        ->and($intent->user_message)->toBe('Tu banco rechazo la operacion')
        ->and($intent->provider_event)->toBe('charge.status.changed');
});
