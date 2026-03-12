<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\User;
use Illuminate\Support\Carbon;

class DashboardService
{
    public function __construct(
        private ReportService $reportService
    ) {}

    public function summary(User $user, ?int $branchId = null, ?string $fromDate = null, ?string $toDate = null): array
    {
        $from = $fromDate ? Carbon::parse($fromDate) : now()->startOfMonth();
        $to = $toDate ? Carbon::parse($toDate) : now()->endOfDay();
        $fromStr = $from->toDateString();
        $toStr = $to->toDateString();

        $ordersQuery = Order::query()->forUser($user)->whereBetween('ordered_at', [$from, $to]);
        if ($branchId !== null) {
            $ordersQuery->where('branch_id', $branchId);
        }

        $totalSales = (clone $ordersQuery)->whereIn('payment_status', [Order::PAYMENT_STATUS_PAID, Order::PAYMENT_STATUS_PARTIALLY_PAID])->sum('total');
        $totalOrders = (clone $ordersQuery)->count();
        $totalCustomers = Customer::query()->forUser($user)->count();
        $totalProducts = Product::query()->forUser($user)->count();
        $lowStockCount = ProductStock::query()->forUser($user)->lowStock()->count();
        $pendingOrdersCount = Order::query()->forUser($user)->where('status', Order::STATUS_PENDING)->count();
        $paidOrdersCount = Order::query()->forUser($user)->whereIn('payment_status', [Order::PAYMENT_STATUS_PAID, Order::PAYMENT_STATUS_PARTIALLY_PAID])->count();
        $salesByBranch = $this->reportService->salesByBranch($user, $fromStr, $toStr);
        $topProducts = $this->reportService->topProducts($user, $fromStr, $toStr, $branchId, 5);
        $recentOrders = Order::query()->forUser($user)->with(['branch', 'customer'])->when($branchId !== null, fn ($q) => $q->where('branch_id', $branchId))->orderByDesc('ordered_at')->limit(10)->get();

        $salesChartQuery = Order::query()->forUser($user)->whereIn('payment_status', [Order::PAYMENT_STATUS_PAID, Order::PAYMENT_STATUS_PARTIALLY_PAID])->whereBetween('ordered_at', [$from, $to]);
        if ($branchId !== null) {
            $salesChartQuery->where('branch_id', $branchId);
        }
        $salesChartData = $salesChartQuery->selectRaw('DATE(ordered_at) as ordered_date, SUM(total) as total')->groupBy('ordered_date')->orderBy('ordered_date')->get()->keyBy('ordered_date')->map(fn ($r) => round((float) $r->total, 2))->toArray();

        return [
            'total_sales' => round($totalSales, 2),
            'total_orders' => $totalOrders,
            'total_customers' => $totalCustomers,
            'total_products' => $totalProducts,
            'low_stock_products_count' => $lowStockCount,
            'pending_orders_count' => $pendingOrdersCount,
            'paid_orders_count' => $paidOrdersCount,
            'sales_by_branch' => $salesByBranch,
            'top_products' => $topProducts,
            'recent_orders' => $recentOrders,
            'sales_chart_data' => $salesChartData,
        ];
    }
}
