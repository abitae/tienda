<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BranchController;
use App\Http\Controllers\Api\V1\BranchProductController;
use App\Http\Controllers\Api\V1\CartController;
use App\Http\Controllers\Api\V1\CompanyController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\CouponController;
use App\Http\Controllers\Api\V1\ActivityLogController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\OrderController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\ReportController;
use App\Http\Controllers\Api\V1\AddressController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\ProductImageController;
use App\Http\Controllers\Api\V1\ProductStockController;
use App\Http\Controllers\Api\V1\StockMovementController;
use App\Http\Controllers\Api\V1\TagController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\WebhookController;
use App\Http\Controllers\Api\V1\PaymentGatewayController;
use App\Http\Controllers\Api\V1\CompanyPaymentGatewayController;
use App\Http\Controllers\Api\V1\BranchPaymentGatewayController;
use App\Http\Controllers\Api\V1\PaymentIntentController;
use App\Http\Controllers\Api\V1\PaymentWebhookController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::middleware('throttle:60,1')->group(function (): void {
        Route::post('webhooks/culqi', [WebhookController::class, 'culqi'])->name('webhooks.culqi');
        Route::post('webhooks/izipay', [WebhookController::class, 'izipay'])->name('webhooks.izipay');
        Route::post('webhooks/mercadopago', [WebhookController::class, 'mercadopago'])->name('webhooks.mercadopago');
    });

    Route::prefix('auth')->group(function (): void {
        Route::post('login', [AuthController::class, 'login']);
        Route::middleware('auth:sanctum')->group(function (): void {
            Route::post('logout', [AuthController::class, 'logout']);
            Route::get('me', [AuthController::class, 'me']);
        });
    });

    Route::middleware(['auth:sanctum'])->group(function (): void {
        Route::apiResource('companies', CompanyController::class)->only(['index', 'store', 'show', 'update']);
        Route::apiResource('branches', BranchController::class);
        Route::get('branches/{branch}/products', [BranchProductController::class, 'index'])->name('branches.products.index');
        Route::apiResource('users', UserController::class);

        Route::apiResource('categories', CategoryController::class);
        Route::apiResource('customers', CustomerController::class);
        Route::apiResource('addresses', AddressController::class);
        Route::get('carts/current', [CartController::class, 'current'])->name('carts.current');
        Route::post('carts/items', [CartController::class, 'addItem'])->name('carts.items.store');
        Route::put('carts/items/{cart_item}', [CartController::class, 'updateItem'])->name('carts.items.update');
        Route::delete('carts/items/{cart_item}', [CartController::class, 'removeItem'])->name('carts.items.destroy');
        Route::delete('carts/clear', [CartController::class, 'clear'])->name('carts.clear');
        Route::apiResource('coupons', CouponController::class);
        Route::post('coupons/validate', [CouponController::class, 'validateCoupon'])->name('coupons.validate');
        Route::apiResource('orders', OrderController::class)->only(['index', 'store', 'show', 'update']);
        Route::post('orders/{order}/cancel', [OrderController::class, 'cancel'])->name('orders.cancel');
        Route::get('payment-gateways', [PaymentGatewayController::class, 'index'])->name('payment-gateways.index');
        Route::apiResource('company-payment-gateways', CompanyPaymentGatewayController::class);
        Route::post('company-payment-gateways/{company_payment_gateway}/set-default', [CompanyPaymentGatewayController::class, 'setDefault'])->name('company-payment-gateways.set-default');
        Route::post('company-payment-gateways/{company_payment_gateway}/toggle-enabled', [CompanyPaymentGatewayController::class, 'toggleEnabled'])->name('company-payment-gateways.toggle-enabled');
        Route::apiResource('branch-payment-gateways', BranchPaymentGatewayController::class);
        Route::post('branch-payment-gateways/{branch_payment_gateway}/set-default', [BranchPaymentGatewayController::class, 'setDefault'])->name('branch-payment-gateways.set-default');
        Route::post('branch-payment-gateways/{branch_payment_gateway}/toggle-enabled', [BranchPaymentGatewayController::class, 'toggleEnabled'])->name('branch-payment-gateways.toggle-enabled');
        Route::get('payment-intents', [PaymentIntentController::class, 'index'])->name('payment-intents.index');
        Route::post('payment-intents', [PaymentIntentController::class, 'store'])->name('payment-intents.store');
        Route::get('payment-intents/{payment_intent}', [PaymentIntentController::class, 'show'])->name('payment-intents.show');
        Route::post('payment-intents/{payment_intent}/refresh-status', [PaymentIntentController::class, 'refreshStatus'])->name('payment-intents.refresh-status');
        Route::get('payment-webhooks', [PaymentWebhookController::class, 'index'])->name('payment-webhooks.index');
        Route::get('payment-webhooks/{payment_webhook}', [PaymentWebhookController::class, 'show'])->name('payment-webhooks.show');
        Route::get('payments', [PaymentController::class, 'index'])->name('payments.index');
        Route::post('payments', [PaymentController::class, 'store'])->name('payments.store');
        Route::get('payments/{payment}', [PaymentController::class, 'show'])->name('payments.show');
        Route::post('payments/{payment}/refund', [PaymentController::class, 'refund'])->name('payments.refund');
        Route::get('reports/sales', [ReportController::class, 'sales'])->name('reports.sales');
        Route::get('reports/orders', [ReportController::class, 'orders'])->name('reports.orders');
        Route::get('reports/stock-low', [ReportController::class, 'stockLow'])->name('reports.stock-low');
        Route::get('reports/top-products', [ReportController::class, 'topProducts'])->name('reports.top-products');
        Route::get('reports/top-customers', [ReportController::class, 'topCustomers'])->name('reports.top-customers');
        Route::get('reports/sales-by-branch', [ReportController::class, 'salesByBranch'])->name('reports.sales-by-branch');
        Route::get('dashboard/summary', [DashboardController::class, 'summary'])->name('dashboard.summary');
        Route::get('activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs.index');
        Route::apiResource('tags', TagController::class);
        Route::apiResource('products', ProductController::class);
        Route::post('products/{product}/images', [ProductImageController::class, 'store'])->name('products.images.store');
        Route::put('products/{product}/images/{image}', [ProductImageController::class, 'update'])->name('products.images.update');
        Route::delete('products/{product}/images/{image}', [ProductImageController::class, 'destroy'])->name('products.images.destroy');

        Route::get('product-stocks', [ProductStockController::class, 'index'])->name('product-stocks.index');
        Route::post('product-stocks', [ProductStockController::class, 'store'])->name('product-stocks.store');
        Route::get('product-stocks/{product_stock}', [ProductStockController::class, 'show'])->name('product-stocks.show');
        Route::put('product-stocks/{product_stock}', [ProductStockController::class, 'update'])->name('product-stocks.update');
        Route::delete('product-stocks/{product_stock}', [ProductStockController::class, 'destroy'])->name('product-stocks.destroy');
        Route::post('product-stocks/{product_stock}/adjust', [ProductStockController::class, 'adjust'])->name('product-stocks.adjust');

        Route::get('stock-movements', [StockMovementController::class, 'index'])->name('stock-movements.index');
    });
});
