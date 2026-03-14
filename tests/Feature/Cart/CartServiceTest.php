<?php

use App\Models\Branch;
use App\Models\Cart;
use App\Models\Company;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Validation\ValidationException;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'Test Company',
        'tax_id' => '20111111111',
        'email' => 'test@company.com',
        'currency' => 'PEN',
        'is_active' => true,
    ]);
    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'name' => 'Test Branch',
        'code' => 'TEST',
        'is_main' => true,
        'is_active' => true,
    ]);
    $this->user = User::factory()->create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
    ]);
    $this->cartService = app(CartService::class);
});

test('getOrCreateCurrentCart creates cart when user has company', function () {
    $cart = $this->cartService->getOrCreateCurrentCart($this->user);

    expect($cart)->toBeInstanceOf(Cart::class)
        ->and($cart->company_id)->toBe($this->company->id)
        ->and($cart->user_id)->toBe($this->user->id)
        ->and($cart->status)->toBe(Cart::STATUS_ACTIVE)
        ->and($cart->items)->toHaveCount(0);
});

test('getOrCreateCurrentCart returns same cart on second call', function () {
    $cart1 = $this->cartService->getOrCreateCurrentCart($this->user);
    $cart2 = $this->cartService->getOrCreateCurrentCart($this->user);

    expect($cart1->id)->toBe($cart2->id);
});

test('getOrCreateCurrentCart throws when user has no company and no branch', function () {
    $userNoCompany = User::factory()->create(['company_id' => null, 'branch_id' => null]);

    $this->cartService->getOrCreateCurrentCart($userNoCompany);
})->throws(ValidationException::class);

test('addItem adds product to cart and recalculates totals', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Test Product',
        'slug' => 'test-product-1',
        'sku' => 'SKU-001',
        'price' => 100,
        'tax_rate' => 18,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => false,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, null);
    $cart = $this->cartService->addItem($cart, $product->id, 2, $this->user);

    expect($cart->items)->toHaveCount(1)
        ->and($cart->items->first()->quantity)->toBe(2)
        ->and((float) $cart->items->first()->unit_price)->toBe(100.0)
        ->and((float) $cart->subtotal)->toBe(200.0)
        ->and((float) $cart->total)->toBeGreaterThan(200.0);
});

test('addItem with branch checks stock and allows when available', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Stocked Product',
        'slug' => 'stocked-product-1',
        'sku' => 'SKU-002',
        'price' => 50,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => true,
        'allow_backorders' => false,
    ]);
    ProductStock::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'product_id' => $product->id,
        'stock' => 10,
        'reserved_stock' => 0,
        'is_available' => true,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, $this->branch->id);
    $cart = $this->cartService->addItem($cart, $product->id, 3, $this->user);

    expect($cart->items)->toHaveCount(1)
        ->and($cart->items->first()->quantity)->toBe(3);
});

test('addItem throws when quantity exceeds stock in branch', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Limited Product',
        'slug' => 'limited-product-1',
        'sku' => 'SKU-003',
        'price' => 30,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => true,
        'allow_backorders' => false,
    ]);
    ProductStock::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'product_id' => $product->id,
        'stock' => 2,
        'reserved_stock' => 0,
        'is_available' => true,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user, null, $this->branch->id);

    $this->cartService->addItem($cart, $product->id, 5, $this->user);
})->throws(ValidationException::class);

test('updateItem reduces quantity and recalculates', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Update Product',
        'slug' => 'update-product-1',
        'sku' => 'SKU-004',
        'price' => 20,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => false,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user);
    $cart = $this->cartService->addItem($cart, $product->id, 5, $this->user);
    $item = $cart->items->first();

    $cart = $this->cartService->updateItem($item, 2);

    expect($cart->items->first()->quantity)->toBe(2)
        ->and((float) $cart->subtotal)->toBe(40.0);
});

test('updateItem quantity zero removes item', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Remove Product',
        'slug' => 'remove-product-1',
        'sku' => 'SKU-005',
        'price' => 15,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => false,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user);
    $cart = $this->cartService->addItem($cart, $product->id, 1, $this->user);
    $item = $cart->items->first();

    $cart = $this->cartService->updateItem($item, 0);

    expect($cart->items)->toHaveCount(0)
        ->and((float) $cart->total)->toBe(0.0);
});

test('removeItem deletes item and recalculates', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Removable Product',
        'slug' => 'removable-product-1',
        'sku' => 'SKU-006',
        'price' => 25,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => false,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user);
    $cart = $this->cartService->addItem($cart, $product->id, 1, $this->user);
    $item = $cart->items->first();

    $cart = $this->cartService->removeItem($item);

    expect($cart->items)->toHaveCount(0)
        ->and((float) $cart->total)->toBe(0.0);
});

test('applyCoupon applies valid coupon and recalculates discount', function () {
    $product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Coupon Product',
        'slug' => 'coupon-product-1',
        'sku' => 'SKU-007',
        'price' => 100,
        'tax_rate' => 0,
        'is_active' => true,
        'status' => 'published',
        'track_stock' => false,
    ]);
    Coupon::create([
        'company_id' => $this->company->id,
        'code' => 'TEST10',
        'type' => 'percentage',
        'value' => 10,
        'min_order_amount' => 50,
        'usage_limit' => 10,
        'used_count' => 0,
        'starts_at' => now()->subDay(),
        'ends_at' => now()->addMonth(),
        'is_active' => true,
    ]);

    $cart = $this->cartService->getOrCreateCurrentCart($this->user);
    $cart = $this->cartService->addItem($cart, $product->id, 1, $this->user);
    $cart = $this->cartService->applyCoupon($cart, 'TEST10');

    expect($cart->coupon_id)->not->toBeNull()
        ->and((float) $cart->discount_total)->toBe(10.0)
        ->and((float) $cart->total)->toBe(90.0);
});

test('applyCoupon throws for invalid code', function () {
    $cart = $this->cartService->getOrCreateCurrentCart($this->user);

    $this->cartService->applyCoupon($cart, 'INVALID');
})->throws(ValidationException::class);
