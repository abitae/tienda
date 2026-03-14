<?php

use App\Enums\ElectronicDocumentStatus;
use App\Enums\PaymentMethod;
use App\Enums\ReceiptType;
use App\Models\Branch;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Company;
use App\Models\CompanyEinvoiceConfig;
use App\Models\Customer;
use App\Models\ElectronicDocument;
use App\Models\Order;
use App\Models\Product;
use App\Models\SalesNote;
use App\Models\User;
use App\Services\OrderService;
use App\Services\PaymentService;
use App\Services\Payments\SunatSubmissionService;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

beforeEach(function () {
    Storage::fake('local');
    config()->set('einvoice.storage_disk', 'local');
    config()->set('queue.default', 'sync');

    $this->company = Company::create([
        'name' => 'Acme SAC',
        'legal_name' => 'Acme Sociedad Anonima Cerrada',
        'tax_id' => '20100000001',
        'currency' => 'PEN',
        'timezone' => 'America/Lima',
        'address' => 'Av. Principal 123',
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'name' => 'Lima',
        'code' => 'LIM',
        'sunat_establishment_code' => '0001',
    ]);

    $this->user = User::factory()->create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
    ]);

    $this->customer = Customer::create([
        'company_id' => $this->company->id,
        'first_name' => 'Maria',
        'last_name' => 'Lopez',
        'document_type' => 'dni',
        'document_number' => '12345678',
        'email' => 'maria@example.com',
        'is_active' => true,
    ]);

    $this->product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Producto Demo',
        'sku' => 'SKU-1',
        'price' => 100,
        'tax_rate' => 18,
        'sunat_unit_code' => 'NIU',
        'affectation_igv_code' => '10',
        'allow_backorders' => true,
        'status' => Product::STATUS_PUBLISHED,
        'is_active' => true,
    ]);

    CompanyEinvoiceConfig::create([
        'company_id' => $this->company->id,
        'environment' => 'beta',
        'sol_user' => 'MODDATOS',
        'sol_password' => 'moddatos',
        'certificate_path' => 'certs/demo.pem',
        'fiscal_ubigeo' => '150101',
        'fiscal_department' => 'LIMA',
        'fiscal_province' => 'LIMA',
        'fiscal_district' => 'LIMA',
        'fiscal_address_line' => 'Av. Principal 123',
        'is_active' => true,
    ]);
});

function createCartForOrder(User $user, Branch $branch, Customer $customer, Product $product): Cart
{
    $cart = Cart::create([
        'company_id' => $user->company_id,
        'user_id' => $user->id,
        'customer_id' => $customer->id,
        'branch_id' => $branch->id,
        'status' => Cart::STATUS_ACTIVE,
        'subtotal' => 100,
        'tax_total' => 18,
        'discount_total' => 0,
        'total' => 118,
    ]);

    CartItem::create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 1,
        'unit_price' => 100,
        'discount' => 0,
        'tax' => 18,
        'subtotal' => 100,
        'total' => 118,
    ]);

    return $cart->fresh(['items.product', 'customer', 'branch']);
}

test('createFromCart generates an internal sales note', function () {
    $cart = createCartForOrder($this->user, $this->branch, $this->customer, $this->product);

    $order = app(OrderService::class)->createFromCart($cart, [
        'receipt_type' => ReceiptType::SALES_NOTE_ONLY,
    ]);

    $salesNote = SalesNote::where('order_id', $order->id)->first();

    expect($salesNote)->not->toBeNull()
        ->and($salesNote->full_number)->toStartWith('NV001-')
        ->and($salesNote->items)->toHaveCount(1);

    Storage::disk('local')->assertExists($salesNote->pdf_path);
});

test('approved payment for sales note only does not generate an electronic document', function () {
    $cart = createCartForOrder($this->user, $this->branch, $this->customer, $this->product);
    $order = app(OrderService::class)->createFromCart($cart, [
        'receipt_type' => ReceiptType::SALES_NOTE_ONLY,
    ]);

    app(PaymentService::class)->register($order, [
        'amount' => 118,
        'method' => PaymentMethod::CASH,
        'status' => 'approved',
    ], $this->user);

    expect(ElectronicDocument::count())->toBe(0)
        ->and($order->fresh()->salesNote?->status)->toBe('paid');
});

test('approved payment for boleta queues and issues an accepted electronic document', function () {
    $cart = createCartForOrder($this->user, $this->branch, $this->customer, $this->product);
    $order = app(OrderService::class)->createFromCart($cart, [
        'receipt_type' => ReceiptType::BOLETA,
    ]);

    $mock = Mockery::mock(SunatSubmissionService::class);
    $mock->shouldReceive('submit')
        ->once()
        ->andReturn([
            'success' => true,
            'status' => ElectronicDocumentStatus::ACCEPTED,
            'xml' => '<xml>signed</xml>',
            'cdr' => 'zip-content',
            'cdr_response' => [
                'code' => '0',
                'description' => 'ACEPTADO',
                'notes' => [],
            ],
        ]);
    $this->app->instance(SunatSubmissionService::class, $mock);

    app(PaymentService::class)->register($order, [
        'amount' => 118,
        'method' => PaymentMethod::CASH,
        'status' => 'approved',
    ], $this->user);

    $document = ElectronicDocument::first();

    expect($document)->not->toBeNull()
        ->and($document->document_type)->toBe('03')
        ->and($document->status)->toBe(ElectronicDocumentStatus::ACCEPTED)
        ->and($document->sales_note_id)->not->toBeNull();

    Storage::disk('local')->assertExists($document->xml_signed_path);
    Storage::disk('local')->assertExists($document->cdr_zip_path);
    Storage::disk('local')->assertExists($document->pdf_path);
});

test('factura requires customer with valid ruc and business name', function () {
    $customer = Customer::create([
        'company_id' => $this->company->id,
        'first_name' => 'Carlos',
        'last_name' => 'Perez',
        'document_type' => 'dni',
        'document_number' => '87654321',
        'is_active' => true,
    ]);

    $cart = createCartForOrder($this->user, $this->branch, $customer, $this->product);
    $order = app(OrderService::class)->createFromCart($cart, [
        'receipt_type' => ReceiptType::FACTURA,
    ]);

    expect(fn () => app(PaymentService::class)->register($order, [
        'amount' => 118,
        'method' => PaymentMethod::CASH,
        'status' => 'approved',
    ], $this->user))->toThrow(ValidationException::class);
});
