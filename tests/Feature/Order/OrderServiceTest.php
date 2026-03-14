<?php

use App\Models\Branch;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Company;
use App\Models\CompanyPaymentGateway;
use App\Models\Order;
use App\Models\PaymentIntent;
use App\Models\PaymentGateway;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\StockMovement;
use App\Models\User;
use App\Services\CartService;
use App\Services\OrderService;
use Illuminate\Validation\ValidationException;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'Order Test Company',
        'tax_id' => '20222222222',
        'email' => 'order@company.com',
        'currency' => 'PEN',
        'is_active' => true,
    ]);
    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'name' => 'Order Branch',
        'code' => 'ORD1',
        'is_main' => true,
        'is_active' => true,
    ]);
    $this->user = User::factory()->create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
    ]);
    $this->cartService = app(CartService::class);
    $this->orderService = app(OrderService::class);
});

test('createPendingPaymentFromCart creates pending payment order with items and converts cart', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Order Product',
        'slug' => 'order-product-1',
        'sku' => 'ORD-SKU-001',
        'price' => 80,
        'tax_rate' => 18,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => true,
        'allow_backorders' => false,
    ]);
    ProductStock::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'product_id' => $product->id,
        'stock' => 20,
        'reserved_stock' => 0,
        'is_available' => true,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, $this->branch->id);
    $cart = $this->cartService->addItem($cart, $product->id, 2, $this->user);

    $order = $this->orderService->createPendingPaymentFromCart($cart);

    expect($order)->toBeInstanceOf(Order::class)
        ->and($order->company_id)->toBe($this->company->id)
        ->and($order->branch_id)->toBe($this->branch->id)
        ->and($order->status)->toBe(Order::STATUS_PENDING_PAYMENT)
        ->and($order->payment_status)->toBe(Order::PAYMENT_STATUS_PENDING)
        ->and($order->orderItems)->toHaveCount(1)
        ->and($order->orderItems->first()->quantity)->toBe(2)
        ->and((float) $order->total)->toBeGreaterThan(0);

    $cart->refresh();
    expect($cart->status)->toBe(Cart::STATUS_CONVERTED);
});

test('confirmPendingPaymentOrder decreases stock and creates sale movement', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Stock Product',
        'slug' => 'stock-product-1',
        'sku' => 'ORD-SKU-002',
        'price' => 50,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => true,
        'allow_backorders' => false,
    ]);
    $stock = ProductStock::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'product_id' => $product->id,
        'stock' => 10,
        'reserved_stock' => 0,
        'is_available' => true,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, $this->branch->id);
    $cart = $this->cartService->addItem($cart, $product->id, 3, $this->user);
    $order = $this->orderService->createPendingPaymentFromCart($cart);

    $stock->refresh();
    expect($stock->stock)->toBe(10);

    $this->orderService->confirmPendingPaymentOrder($order);
    $stock->refresh();
    expect($stock->stock)->toBe(7);

    $movement = StockMovement::where('product_id', $product->id)
        ->where('type', StockMovement::TYPE_SALE)
        ->first();
    expect($movement)->not->toBeNull()
        ->and($movement->quantity)->toBe(-3);
});

test('createFromCart throws when cart has no items', function () {
    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, $this->branch->id);

    $this->orderService->createFromCart($cart);
})->throws(ValidationException::class);

test('createPendingPaymentFromCart does not create sales note or adjust stock before payment', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Pending Product',
        'slug' => 'pending-product-1',
        'sku' => 'ORD-SKU-006',
        'price' => 40,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => true,
        'allow_backorders' => false,
    ]);
    $stock = ProductStock::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'product_id' => $product->id,
        'stock' => 8,
        'reserved_stock' => 0,
        'is_available' => true,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, $this->branch->id);
    $cart = $this->cartService->addItem($cart, $product->id, 2, $this->user);

    $order = $this->orderService->createPendingPaymentFromCart($cart, ['receipt_type' => 'boleta']);

    expect($order->salesNote)->toBeNull();
    expect($stock->fresh()->stock)->toBe(8);
    $this->assertDatabaseMissing('sales_notes', ['order_id' => $order->id]);
});

test('createFromCart throws when cart has no branch', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'No Branch Product',
        'slug' => 'no-branch-product-1',
        'sku' => 'ORD-SKU-003',
        'price' => 10,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => false,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user);
    $cart->update(['branch_id' => null]);
    $cart->items()->create([
        'product_id' => $product->id,
        'quantity' => 1,
        'unit_price' => 10,
        'tax' => 0,
        'discount' => 0,
        'subtotal' => 10,
        'total' => 10,
    ]);
    $cart->load('items');

    $this->orderService->createFromCart($cart);
})->throws(ValidationException::class);

test('cancel order updates status and returns stock', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Cancel Product',
        'slug' => 'cancel-product-1',
        'sku' => 'ORD-SKU-004',
        'price' => 25,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => true,
        'allow_backorders' => false,
    ]);
    $stock = ProductStock::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'product_id' => $product->id,
        'stock' => 5,
        'reserved_stock' => 0,
        'is_available' => true,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, $this->branch->id);
    $cart = $this->cartService->addItem($cart, $product->id, 2, $this->user);
    $order = $this->orderService->createFromCart($cart);

    expect($stock->fresh()->stock)->toBe(3);

    $this->orderService->cancel($order->fresh(['orderItems']), $this->user);

    $order->refresh();
    expect($order->status)->toBe(Order::STATUS_CANCELLED)
        ->and($order->payment_status)->toBe(Order::PAYMENT_STATUS_PENDING);

    $stock->refresh();
    expect($stock->stock)->toBe(5);

    $returnMovement = StockMovement::where('product_id', $product->id)
        ->where('type', StockMovement::TYPE_RETURN)
        ->first();
    expect($returnMovement)->not->toBeNull()
        ->and($returnMovement->quantity)->toBe(2);
});

test('cancel order throws when already cancelled', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Already Cancelled',
        'slug' => 'already-cancelled-1',
        'sku' => 'ORD-SKU-005',
        'price' => 10,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => false,
    ]);
    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, $this->branch->id);
    $cart = $this->cartService->addItem($cart, $product->id, 1, $this->user);
    $order = $this->orderService->createFromCart($cart);
    $this->orderService->cancel($order->fresh(['orderItems']), $this->user);

    $this->orderService->cancel($order->fresh(['orderItems']), $this->user);
})->throws(ValidationException::class);

test('expirePendingPaymentOrders cancels stale orders and expires active intents', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Expired Product',
        'slug' => 'expired-product-1',
        'sku' => 'ORD-SKU-007',
        'price' => 10,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => false,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, $this->branch->id);
    $cart = $this->cartService->addItem($cart, $product->id, 1, $this->user);
    $order = $this->orderService->createPendingPaymentFromCart($cart);
    $order->update(['ordered_at' => now()->subDay()->subMinute()]);

    $gateway = PaymentGateway::create([
        'code' => 'test-gateway',
        'name' => 'Test Gateway',
        'is_active' => true,
    ]);
    $companyGateway = CompanyPaymentGateway::create([
        'company_id' => $this->company->id,
        'payment_gateway_id' => $gateway->id,
        'environment' => 'sandbox',
        'is_enabled' => true,
        'is_default' => true,
    ]);

    PaymentIntent::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'order_id' => $order->id,
        'payment_gateway_id' => $gateway->id,
        'company_payment_gateway_id' => $companyGateway->id,
        'currency' => 'PEN',
        'amount' => 10,
        'status' => 'pending',
    ]);

    $expired = $this->orderService->expirePendingPaymentOrders();

    expect($expired)->toBe(1)
        ->and($order->fresh()->status)->toBe(Order::STATUS_CANCELLED)
        ->and(PaymentIntent::first()?->fresh()->status)->toBe('expired');
});
