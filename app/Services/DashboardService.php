<?php

namespace App\Services;

use App\Enums\PaymentStatus;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

class DashboardService
{
    public function __construct(
        private ReportService $reportService
    ) {}

    public function summary(User $user, array $filters = []): array
    {
        $normalizedFilters = $this->normalizeFilters($filters);
        $salesFilters = [
            'from_date' => $normalizedFilters['from_date'],
            'to_date' => $normalizedFilters['to_date'],
            'branch_id' => $normalizedFilters['branch_id'],
        ];

        $salesReport = $this->reportService->sales($user, $salesFilters);
        $salesByBranchReport = $this->reportService->salesByBranch($user, $salesFilters);
        $topProductsReport = $this->reportService->topProducts($user, array_merge($salesFilters, ['limit' => 5]));

        $rangeOrdersQuery = $this->rangeOrdersQuery($user, $normalizedFilters);
        $allOrdersQuery = Order::query()
            ->forUser($user)
            ->when($normalizedFilters['branch_id'] !== null, fn (Builder $query) => $query->where('branch_id', $normalizedFilters['branch_id']));

        $overview = [
            'total_sales' => $salesReport['summary']['total_sales'],
            'total_orders' => $salesReport['summary']['total_orders'],
            'average_ticket' => $salesReport['summary']['average_ticket'],
            'total_customers' => Customer::query()->forUser($user)->count(),
            'total_products' => Product::query()->forUser($user)->count(),
            'pending_orders_count' => (clone $allOrdersQuery)->whereIn('status', [Order::STATUS_PENDING, Order::STATUS_PENDING_PAYMENT])->count(),
            'paid_orders_count' => (clone $allOrdersQuery)->whereIn('payment_status', [PaymentStatus::PAID, PaymentStatus::PARTIALLY_PAID])->count(),
            'low_stock_products_count' => ProductStock::query()
                ->forUser($user)
                ->lowStock()
                ->when($normalizedFilters['branch_id'] !== null, fn (Builder $query) => $query->where('branch_id', $normalizedFilters['branch_id']))
                ->count(),
        ];

        $recentOrders = (clone $rangeOrdersQuery)
            ->with(['branch', 'customer'])
            ->orderByDesc('ordered_at')
            ->limit(8)
            ->get();

        $alerts = collect([
            $overview['low_stock_products_count'] > 0 ? [
                'type' => 'warning',
                'title' => 'Stock bajo',
                'message' => "{$overview['low_stock_products_count']} registros requieren reposicion.",
                'href' => '/reports/stock-low',
            ] : null,
            $overview['pending_orders_count'] > 0 ? [
                'type' => 'info',
                'title' => 'Pedidos pendientes',
                'message' => "{$overview['pending_orders_count']} pedidos siguen pendientes.",
                'href' => '/reports/orders',
            ] : null,
        ])->filter()->values()->all();

        return [
            'filters' => $salesReport['filters'],
            'overview' => $overview,
            'alerts' => $alerts,
            'sales_chart' => $salesReport['data'],
            'sales_breakdown' => [
                'payment_status' => $salesReport['summary']['payment_status_breakdown'],
                'order_status' => $salesReport['summary']['order_status_breakdown'],
            ],
            'sales_by_branch' => $salesByBranchReport['data'],
            'top_products' => $topProductsReport['data'],
            'recent_orders' => $recentOrders,
        ];
    }

    protected function normalizeFilters(array $filters): array
    {
        $from = ! empty($filters['from_date'])
            ? Carbon::parse($filters['from_date'])->startOfDay()
            : now()->startOfMonth();
        $to = ! empty($filters['to_date'])
            ? Carbon::parse($filters['to_date'])->endOfDay()
            : now()->endOfDay();

        return [
            'from_date' => $from->toDateString(),
            'to_date' => $to->toDateString(),
            'from' => $from,
            'to' => $to,
            'branch_id' => isset($filters['branch_id']) ? (int) $filters['branch_id'] : null,
        ];
    }

    protected function rangeOrdersQuery(User $user, array $filters): Builder
    {
        return Order::query()
            ->forUser($user)
            ->whereBetween('ordered_at', [$filters['from'], $filters['to']])
            ->when($filters['branch_id'] !== null, fn (Builder $query) => $query->where('branch_id', $filters['branch_id']));
    }
}
