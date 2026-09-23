<?php

use App\Http\Controllers\Web\StorefrontController;
use App\Http\Controllers\Web\StorefrontCartController;
use App\Http\Controllers\Web\StorefrontCheckoutController;
use App\Http\Controllers\Web\StorefrontAuthController;
use App\Http\Controllers\Web\StorefrontPasswordController;
use App\Http\Controllers\Web\StorefrontSocialiteController;
use App\Http\Controllers\Web\StorefrontAccountController;
use App\Http\Controllers\SessionTokenController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::prefix('tienda')->group(function () {
    Route::get('/', [StorefrontController::class, 'home'])->name('storefront.home');
    Route::get('/catalogo', [StorefrontController::class, 'catalog'])->name('storefront.catalog');
    Route::get('/buscar', [StorefrontController::class, 'catalog'])->name('storefront.search');
    Route::get('/ofertas', [StorefrontController::class, 'offers'])->name('storefront.offers');
    Route::get('/marcas', [StorefrontController::class, 'brands'])->name('storefront.brands');
    Route::get('/marcas/{slug}', [StorefrontController::class, 'brand'])->name('storefront.brand');
    Route::get('/productos/{slug}', [StorefrontController::class, 'product'])->name('storefront.product');
    Route::get('/carrito', [StorefrontController::class, 'cart'])->name('storefront.cart');
    Route::get('/checkout', [StorefrontController::class, 'checkout'])->name('storefront.checkout');
    Route::get('/pedidos/{order}/pendiente-pago', [StorefrontCheckoutController::class, 'showPendingOrder'])->name('storefront.pending-order.show');

    Route::middleware('guest:customer')->group(function () {
        Route::get('/login', [StorefrontAuthController::class, 'loginPage'])->name('storefront.login');
        Route::post('/login', [StorefrontAuthController::class, 'login'])->name('storefront.login.store');
        Route::get('/registro', [StorefrontAuthController::class, 'registerPage'])->name('storefront.register');
        Route::post('/registro', [StorefrontAuthController::class, 'register'])->name('storefront.register.store');
        Route::get('/olvide-contrasena', [StorefrontPasswordController::class, 'forgotPasswordPage'])->name('storefront.password.request');
        Route::post('/olvide-contrasena', [StorefrontPasswordController::class, 'sendResetLink'])->name('storefront.password.email');
        Route::get('/restablecer-contrasena/{token}', [StorefrontPasswordController::class, 'resetPasswordPage'])->name('storefront.password.reset');
        Route::post('/restablecer-contrasena', [StorefrontPasswordController::class, 'resetPassword'])->name('storefront.password.update');
    });

    Route::get('/auth/{provider}/redirect', [StorefrontSocialiteController::class, 'redirect'])->name('storefront.social.redirect');
    Route::get('/auth/{provider}/callback', [StorefrontSocialiteController::class, 'callback'])->name('storefront.social.callback');
    Route::post('/logout', [StorefrontAuthController::class, 'logout'])->middleware('auth:customer')->name('storefront.logout');

    Route::middleware('auth:customer')->prefix('mi-cuenta')->group(function () {
        Route::get('/', [StorefrontAccountController::class, 'dashboard'])->name('storefront.account.dashboard');
        Route::get('/perfil', [StorefrontAccountController::class, 'profile'])->name('storefront.account.profile');
        Route::patch('/perfil', [StorefrontAccountController::class, 'updateProfile'])->name('storefront.account.profile.update');
        Route::get('/direcciones', [StorefrontAccountController::class, 'addresses'])->name('storefront.account.addresses');
        Route::post('/direcciones', [StorefrontAccountController::class, 'storeAddress'])->name('storefront.account.addresses.store');
        Route::patch('/direcciones/{addressId}', [StorefrontAccountController::class, 'updateAddress'])->name('storefront.account.addresses.update');
        Route::delete('/direcciones/{addressId}', [StorefrontAccountController::class, 'destroyAddress'])->name('storefront.account.addresses.destroy');
        Route::get('/pedidos', [StorefrontAccountController::class, 'orders'])->name('storefront.account.orders');
        Route::get('/pedidos/{orderId}', [StorefrontAccountController::class, 'order'])->name('storefront.account.orders.show');
    });

    Route::prefix('api')->group(function () {
        Route::get('/cart', [StorefrontCartController::class, 'show'])->name('storefront.api.cart.show');
        Route::post('/cart/items', [StorefrontCartController::class, 'addItem'])->name('storefront.api.cart.items.store');
        Route::patch('/cart/items/{cartItem}', [StorefrontCartController::class, 'updateItem'])->name('storefront.api.cart.items.update');
        Route::delete('/cart/items/{cartItem}', [StorefrontCartController::class, 'removeItem'])->name('storefront.api.cart.items.destroy');
        Route::delete('/cart', [StorefrontCartController::class, 'clear'])->name('storefront.api.cart.clear');
        Route::post('/checkout', [StorefrontCheckoutController::class, 'store'])->name('storefront.api.checkout.store');
        Route::post('/orders/{order}/payment-intents', [StorefrontCheckoutController::class, 'retryPayment'])->name('storefront.api.orders.payment-intents.store');
        Route::post('/orders/{order}/culqi/charge', [StorefrontCheckoutController::class, 'processCulqiToken'])->name('storefront.api.orders.culqi.charge');
        Route::post('/orders/{order}/mercadopago/charge', [StorefrontCheckoutController::class, 'processMercadoPagoPayment'])->name('storefront.api.orders.mercadopago.charge');
    });
});

Route::middleware(['auth:web', 'verified'])->group(function () {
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
    Route::inertia('brands', 'brands/index')->name('brands.index');
    Route::inertia('brands/create', 'brands/create')->name('brands.create');
    Route::inertia('brands/{id}/edit', 'brands/edit')->name('brands.edit');
    Route::inertia('brands/{id}', 'brands/show')->name('brands.show');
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
    Route::inertia('electronic-documents', 'electronic-documents/index')->name('electronic-documents.index');
    Route::inertia('electronic-documents/{id}', 'electronic-documents/show')->name('electronic-documents.show');
    Route::inertia('shipment-guides', 'shipment-guides/index')->name('shipment-guides.index');
    Route::inertia('shipment-guides/{id}', 'shipment-guides/show')->name('shipment-guides.show');
    Route::inertia('payment-gateways', 'payment-gateways/index')->name('payment-gateways.index');
    Route::inertia('storefront/banners', 'storefront-admin/banners/index')->name('storefront.banners.index');
    Route::inertia('storefront/banners/create', 'storefront-admin/banners/create')->name('storefront.banners.create');
    Route::inertia('storefront/banners/{id}/edit', 'storefront-admin/banners/edit')->name('storefront.banners.edit');
    Route::inertia('storefront/floors', 'storefront-admin/floors/index')->name('storefront.floors.index');
    Route::inertia('storefront/floors/create', 'storefront-admin/floors/create')->name('storefront.floors.create');
    Route::inertia('storefront/floors/{id}/edit', 'storefront-admin/floors/edit')->name('storefront.floors.edit');
    Route::inertia('storefront/footer', 'storefront-admin/footer/index')->name('storefront.footer.index');
    Route::inertia('storefront/footer/create', 'storefront-admin/footer/create')->name('storefront.footer.create');
    Route::inertia('storefront/footer/{id}/edit', 'storefront-admin/footer/edit')->name('storefront.footer.edit');
    Route::inertia('storefront/benefits', 'storefront-admin/benefits/index')->name('storefront.benefits.index');
    Route::inertia('storefront/benefits/create', 'storefront-admin/benefits/create')->name('storefront.benefits.create');
    Route::inertia('storefront/benefits/{id}/edit', 'storefront-admin/benefits/edit')->name('storefront.benefits.edit');
    Route::inertia('storefront/settings', 'storefront-admin/settings/index')->name('storefront.settings.index');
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
