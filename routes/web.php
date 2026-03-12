<?php

use App\Http\Controllers\SessionTokenController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('auth/session-token', SessionTokenController::class)->name('auth.session-token');
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::inertia('companies', 'companies/index')->name('companies.index');
    Route::inertia('companies/create', 'companies/create')->name('companies.create');
    Route::inertia('companies/{id}/edit', 'companies/edit')->name('companies.edit');
    Route::inertia('companies/{id}', 'companies/show')->name('companies.show');
    Route::inertia('branches', 'branches/index')->name('branches.index');
    Route::inertia('branches/create', 'branches/create')->name('branches.create');
    Route::inertia('branches/{id}/edit', 'branches/edit')->name('branches.edit');
    Route::inertia('branches/{id}', 'branches/show')->name('branches.show');
    Route::inertia('users', 'users/index')->name('users.index');
    Route::inertia('users/create', 'users/create')->name('users.create');
    Route::inertia('users/{id}/edit', 'users/edit')->name('users.edit');
    Route::inertia('users/{id}', 'users/show')->name('users.show');
    Route::inertia('categories', 'categories/index')->name('categories.index');
    Route::inertia('categories/create', 'categories/create')->name('categories.create');
    Route::inertia('categories/{id}/edit', 'categories/edit')->name('categories.edit');
    Route::inertia('tags', 'tags/index')->name('tags.index');
    Route::inertia('tags/create', 'tags/create')->name('tags.create');
    Route::inertia('tags/{id}/edit', 'tags/edit')->name('tags.edit');
    Route::inertia('products', 'products/index')->name('products.index');
    Route::inertia('products/create', 'products/create')->name('products.create');
    Route::inertia('products/{id}/edit', 'products/edit')->name('products.edit');
    Route::inertia('products/{id}', 'products/show')->name('products.show');
    Route::inertia('product-stocks', 'product-stocks/index')->name('product-stocks.index');
    Route::inertia('stock-movements', 'stock-movements/index')->name('stock-movements.index');
    Route::inertia('customers', 'customers/index')->name('customers.index');
    Route::inertia('customers/create', 'customers/create')->name('customers.create');
    Route::inertia('customers/{id}/edit', 'customers/edit')->name('customers.edit');
    Route::inertia('customers/{id}', 'customers/show')->name('customers.show');
    Route::inertia('addresses', 'addresses/index')->name('addresses.index');
    Route::inertia('addresses/create', 'addresses/create')->name('addresses.create');
    Route::inertia('addresses/{id}/edit', 'addresses/edit')->name('addresses.edit');
    Route::inertia('addresses/{id}', 'addresses/show')->name('addresses.show');
    Route::inertia('carts', 'carts/index')->name('carts.index');
    Route::inertia('carts/{id}', 'carts/show')->name('carts.show');
    Route::inertia('orders', 'orders/index')->name('orders.index');
    Route::inertia('orders/{id}', 'orders/show')->name('orders.show');
    Route::inertia('payment-gateways', 'payment-gateways/index')->name('payment-gateways.index');
    Route::inertia('company-payment-gateways', 'company-payment-gateways/index')->name('company-payment-gateways.index');
    Route::inertia('company-payment-gateways/create', 'company-payment-gateways/create')->name('company-payment-gateways.create');
    Route::inertia('company-payment-gateways/{id}', 'company-payment-gateways/show')->name('company-payment-gateways.show');
    Route::inertia('company-payment-gateways/{id}/edit', 'company-payment-gateways/edit')->name('company-payment-gateways.edit');
    Route::inertia('branch-payment-gateways', 'branch-payment-gateways/index')->name('branch-payment-gateways.index');
    Route::inertia('branch-payment-gateways/create', 'branch-payment-gateways/create')->name('branch-payment-gateways.create');
    Route::inertia('branch-payment-gateways/{id}/edit', 'branch-payment-gateways/edit')->name('branch-payment-gateways.edit');
    Route::inertia('payment-intents', 'payment-intents/index')->name('payment-intents.index');
    Route::inertia('payment-intents/{id}', 'payment-intents/show')->name('payment-intents.show');
    Route::inertia('payment-webhooks', 'payment-webhooks/index')->name('payment-webhooks.index');
    Route::inertia('payment-webhooks/{id}', 'payment-webhooks/show')->name('payment-webhooks.show');
    Route::inertia('payments', 'payments/index')->name('payments.index');
    Route::inertia('payments/{id}', 'payments/show')->name('payments.show');
    Route::inertia('coupons', 'coupons/index')->name('coupons.index');
    Route::inertia('coupons/create', 'coupons/create')->name('coupons.create');
    Route::inertia('coupons/{id}/edit', 'coupons/edit')->name('coupons.edit');
    Route::inertia('coupons/{id}', 'coupons/show')->name('coupons.show');
    Route::inertia('reports/sales', 'reports/sales')->name('reports.sales');
    Route::inertia('reports/orders', 'reports/orders')->name('reports.orders');
    Route::inertia('reports/stock-low', 'reports/stock-low')->name('reports.stock-low');
    Route::inertia('reports/top-products', 'reports/top-products')->name('reports.top-products');
    Route::inertia('reports/top-customers', 'reports/top-customers')->name('reports.top-customers');
    Route::inertia('reports/sales-by-branch', 'reports/sales-by-branch')->name('reports.sales-by-branch');
    Route::inertia('activity-logs', 'activity-logs/index')->name('activity-logs.index');
    Route::inertia('settings', 'settings/index')->name('settings.index');
});

require __DIR__.'/settings.php';
