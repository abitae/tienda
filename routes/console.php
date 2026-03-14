<?php

use App\Services\OrderService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('orders:expire-pending-payments', function (OrderService $orderService) {
    $expired = $orderService->expirePendingPaymentOrders();

    $this->info("Expired {$expired} pending payment orders.");
})->purpose('Cancel storefront orders that were not paid within 24 hours');

Schedule::command('orders:expire-pending-payments')->hourly();
