<?php

use App\Models\Branch;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\User;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'Acme',
        'currency' => 'PEN',
        'timezone' => 'America/Lima',
    ]);

    $this->otherCompany = Company::create([
        'name' => 'Other',
        'currency' => 'PEN',
        'timezone' => 'America/Lima',
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'name' => 'Lima Centro',
        'code' => 'LIM',
    ]);

    $this->otherBranch = Branch::create([
        'company_id' => $this->otherCompany->id,
        'name' => 'Cusco',
        'code' => 'CUS',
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
        'document_number' => '11111111',
        'email' => 'maria@example.com',
    ]);

    $this->otherCustomer = Customer::create([
        'company_id' => $this->otherCompany->id,
        'first_name' => 'Jose',
        'last_name' => 'Perez',
        'document_type' => 'dni',
        'document_number' => '22222222',
        'email' => 'jose@example.com',
    ]);

    $this->product = Product::create([
        'company_id' => $this->company->id,
        'name' => 'Teclado',
        'slug' => 'teclado',
        'sku' => 'TEC-1',
        'price' => 100,
        'tax_rate' => 18,
        'status' => 'published',
    ]);

    ProductStock::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'product_id' => $this->product->id,
        'stock' => 3,
        'reserved_stock' => 1,
        'min_stock' => 5,
    ]);

    $paidOrder = Order::create([
        'company_id' => $this->company->id,
        'user_id' => $this->user->id,
        'customer_id' => $this->customer->id,
        'branch_id' => $this->branch->id,
        'order_number' => 'ORD-1',
        'status' => 'confirmed',
        'payment_status' => 'paid',
        'fulfillment_status' => 'pending',
        'currency' => 'PEN',
        'subtotal' => 100,
        'tax_total' => 18,
        'discount_total' => 0,
        'shipping_cost' => 0,
        'total' => 118,
        'ordered_at' => now()->subDay(),
    ]);

    OrderItem::create([
        'order_id' => $paidOrder->id,
        'product_id' => $this->product->id,
        'product_name' => 'Teclado',
        'product_sku' => 'TEC-1',
        'quantity' => 2,
        'unit_price' => 50,
        'discount' => 0,
        'tax' => 18,
        'subtotal' => 100,
        'total' => 118,
    ]);

    $partialOrder = Order::create([
        'company_id' => $this->company->id,
        'user_id' => $this->user->id,
        'customer_id' => $this->customer->id,
        'branch_id' => $this->branch->id,
        'order_number' => 'ORD-2',
        'status' => 'processing',
        'payment_status' => 'partially_paid',
        'fulfillment_status' => 'processing',
        'currency' => 'PEN',
        'subtotal' => 50,
        'tax_total' => 9,
        'discount_total' => 0,
        'shipping_cost' => 0,
        'total' => 59,
        'ordered_at' => now(),
    ]);

    OrderItem::create([
        'order_id' => $partialOrder->id,
        'product_id' => $this->product->id,
        'product_name' => 'Teclado',
        'product_sku' => 'TEC-1',
        'quantity' => 1,
        'unit_price' => 50,
        'discount' => 0,
        'tax' => 9,
        'subtotal' => 50,
        'total' => 59,
    ]);

    Order::create([
        'company_id' => $this->otherCompany->id,
        'branch_id' => $this->otherBranch->id,
        'customer_id' => $this->otherCustomer->id,
        'order_number' => 'ORD-X',
        'status' => 'confirmed',
        'payment_status' => 'paid',
        'fulfillment_status' => 'pending',
        'currency' => 'PEN',
        'subtotal' => 999,
        'tax_total' => 0,
        'discount_total' => 0,
        'shipping_cost' => 0,
        'total' => 999,
        'ordered_at' => now(),
    ]);
});

test('sales report returns only company scoped data', function () {
    $response = $this
        ->actingAs($this->user, 'sanctum')
        ->getJson('/api/v1/reports/sales');

    $response
        ->assertOk()
        ->assertJsonPath('data.summary.total_orders', 2)
        ->assertJsonPath('data.summary.total_sales', 177);

    expect($response->json('data.data'))->toHaveCount(2);
});

test('orders report validates customer company scope', function () {
    $response = $this
        ->actingAs($this->user, 'sanctum')
        ->getJson('/api/v1/reports/orders?customer_id=' . $this->otherCustomer->id);

    $response
        ->assertStatus(422)
        ->assertJsonValidationErrors(['customer_id']);
});

test('stock low report returns normalized stock fields', function () {
    $response = $this
        ->actingAs($this->user, 'sanctum')
        ->getJson('/api/v1/reports/stock-low');

    $response
        ->assertOk()
        ->assertJsonPath('data.summary.low_stock_items', 1)
        ->assertJsonPath('data.data.0.current_stock', 3)
        ->assertJsonPath('data.data.0.reserved_stock', 1)
        ->assertJsonPath('data.data.0.available_stock', 2);

    expect($response->json('data.data.0'))->not->toHaveKey('quantity');
});

test('top reports and branch sales return consistent aggregates', function () {
    $topProducts = $this
        ->actingAs($this->user, 'sanctum')
        ->getJson('/api/v1/reports/top-products');

    $topProducts
        ->assertOk()
        ->assertJsonPath('data.summary.total_quantity_sold', 3)
        ->assertJsonPath('data.data.0.total_revenue', 177);

    $salesByBranch = $this
        ->actingAs($this->user, 'sanctum')
        ->getJson('/api/v1/reports/sales-by-branch');

    $salesByBranch
        ->assertOk()
        ->assertJsonPath('data.summary.total_sales', 177)
        ->assertJsonPath('data.data.0.branch_name', 'Lima Centro');
});

test('report exports return downloadable files', function () {
    $csv = $this
        ->actingAs($this->user, 'sanctum')
        ->get('/api/v1/reports/orders/export/csv');

    $csv
        ->assertOk()
        ->assertHeader('content-type', 'text/csv; charset=UTF-8');

    $pdf = $this
        ->actingAs($this->user, 'sanctum')
        ->get('/api/v1/reports/orders/export/pdf');

    $pdf
        ->assertOk()
        ->assertHeader('content-type', 'application/pdf');
});
