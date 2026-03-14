<?php

use App\Models\Branch;
use App\Models\Company;
use App\Models\Order;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});

test('dashboard summary endpoint returns overview payload', function () {
    $company = Company::create([
        'name' => 'Acme',
        'currency' => 'PEN',
        'timezone' => 'America/Lima',
    ]);

    $branch = Branch::create([
        'company_id' => $company->id,
        'name' => 'Lima',
        'code' => 'LIM',
    ]);

    $user = User::factory()->create([
        'company_id' => $company->id,
        'branch_id' => $branch->id,
    ]);

    Order::create([
        'company_id' => $company->id,
        'user_id' => $user->id,
        'branch_id' => $branch->id,
        'order_number' => 'ORD-DASH-1',
        'status' => 'confirmed',
        'payment_status' => 'paid',
        'fulfillment_status' => 'pending',
        'currency' => 'PEN',
        'subtotal' => 100,
        'tax_total' => 18,
        'discount_total' => 0,
        'shipping_cost' => 0,
        'total' => 118,
        'ordered_at' => now(),
    ]);

    $response = $this
        ->actingAs($user, 'sanctum')
        ->getJson('/api/v1/dashboard/summary');

    $response
        ->assertOk()
        ->assertJsonPath('data.filters.branch_id', null)
        ->assertJsonPath('data.overview.total_sales', 118)
        ->assertJsonPath('data.overview.total_orders', 1);
});
