<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductStock;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class ReportService
{
    public function sales(User $user, ?string $fromDate = null, ?string $toDate = null, ?int $branchId = null, ?string $paymentStatus = null, ?string $status = null): array
    {
        $query = Order::query()->forUser($user)->whereNotNull('ordered_at');
        if ($fromDate) {
            $query->whereDate('ordered_at', '>=', $fromDate);
        }
        if ($toDate) {
            $query->whereDate('ordered_at', '<=', $toDate);
        }
        if ($branchId !== null) {
            $query->where('branch_id', $branchId);
        }
        if ($paymentStatus !== null) {
            $query->where('payment_status', $paymentStatus);
        }
        if ($status !== null) {
            $query->where('status', $status);
        }

        $paid = (clone $query)->whereIn('payment_status', [Order::PAYMENT_STATUS_PAID, Order::PAYMENT_STATUS_PARTIALLY_PAID]);
        $totalSales = (clone $paid)->sum('total');
        $totalOrders = (clone $paid)->count();
        $avgTicket = $totalOrders > 0 ? $totalSales / $totalOrders : 0;

        return [
            'total_sales' => round($totalSales, 2),
            'total_orders' => $totalOrders,
            'average_ticket' => round($avgTicket, 2),
            'from_date' => $fromDate,
            'to_date' => $toDate,
        ];
    }

    public function ordersReport(User $user, ?string $status = null, ?string $paymentStatus = null, ?string $fulfillmentStatus = null, ?int $branchId = null, ?int $customerId = null, ?string $fromDate = null, ?string $toDate = null): array
    {
        $query = Order::query()->forUser($user);
        if ($status !== null) {
            $query->where('status', $status);
        }
        if ($paymentStatus !== null) {
            $query->where('payment_status', $paymentStatus);
        }
        if ($fulfillmentStatus !== null) {
            $query->where('fulfillment_status', $fulfillmentStatus);
        }
        if ($branchId !== null) {
            $query->where('branch_id', $branchId);
        }
        if ($customerId !== null) {
            $query->where('customer_id', $customerId);
        }
        if ($fromDate) {
            $query->whereDate('ordered_at', '>=', $fromDate);
        }
        if ($toDate) {
            $query->whereDate('ordered_at', '<=', $toDate);
        }

        $list = $query->with(['branch', 'customer'])->orderByDesc('ordered_at')->paginate(request()->integer('per_page', 15));
        $totalsByStatus = Order::query()->forUser($user)->selectRaw('status, count(*) as count')->groupBy('status')->pluck('count', 'status')->toArray();

        return [
            'data' => $list->items(),
            'pagination' => [
                'total' => $list->total(),
                'per_page' => $list->perPage(),
                'current_page' => $list->currentPage(),
            ],
            'totals_by_status' => $totalsByStatus,
        ];
    }

    public function stockLow(User $user, ?int $branchId = null): Collection
    {
        $query = ProductStock::query()->forUser($user)->lowStock()->with(['product', 'branch']);
        if ($branchId !== null) {
            $query->where('branch_id', $branchId);
        }

        return $query->get();
    }

    public function topProducts(User $user, ?string $fromDate = null, ?string $toDate = null, ?int $branchId = null, int $limit = 10): array
    {
        $orderIds = Order::query()
            ->forUser($user)
            ->whereIn('status', [Order::STATUS_CONFIRMED, Order::STATUS_PROCESSING, Order::STATUS_SHIPPED, Order::STATUS_DELIVERED])
            ->when($fromDate, fn ($q) => $q->whereDate('ordered_at', '>=', $fromDate))
            ->when($toDate, fn ($q) => $q->whereDate('ordered_at', '<=', $toDate))
            ->when($branchId !== null, fn ($q) => $q->where('branch_id', $branchId))
            ->pluck('id');

        return OrderItem::query()
            ->whereIn('order_id', $orderIds)
            ->selectRaw('product_id, product_name, sum(quantity) as total_quantity, sum(total) as total_revenue')
            ->groupBy('product_id', 'product_name')
            ->orderByDesc('total_quantity')
            ->limit($limit)
            ->get()
            ->toArray();
    }

    public function topCustomers(User $user, ?string $fromDate = null, ?string $toDate = null, int $limit = 10): array
    {
        $query = Order::query()->forUser($user)->whereNotNull('customer_id');
        if ($fromDate) {
            $query->whereDate('ordered_at', '>=', $fromDate);
        }
        if ($toDate) {
            $query->whereDate('ordered_at', '<=', $toDate);
        }

        $aggregates = $query
            ->selectRaw('customer_id, count(*) as order_count, sum(total) as total_spent')
            ->groupBy('customer_id')
            ->orderByDesc('total_spent')
            ->limit($limit)
            ->get();

        $customerIds = $aggregates->pluck('customer_id')->filter()->unique()->values()->all();
        $customers = $customerIds ? \App\Models\Customer::query()->whereIn('id', $customerIds)->get()->keyBy('id') : collect();

        return $aggregates->map(function ($row) use ($customers) {
            $customer = $customers->get($row->customer_id);
            return [
                'customer_id' => $row->customer_id,
                'customer' => $customer ? ['id' => $customer->id, 'first_name' => $customer->first_name, 'last_name' => $customer->last_name, 'email' => $customer->email] : null,
                'order_count' => (int) $row->order_count,
                'total_spent' => round((float) $row->total_spent, 2),
            ];
        })->values()->all();
    }

    public function salesByBranch(User $user, ?string $fromDate = null, ?string $toDate = null): array
    {
        $query = Order::query()->forUser($user)->whereIn('payment_status', [Order::PAYMENT_STATUS_PAID, Order::PAYMENT_STATUS_PARTIALLY_PAID]);
        if ($fromDate) {
            $query->whereDate('ordered_at', '>=', $fromDate);
        }
        if ($toDate) {
            $query->whereDate('ordered_at', '<=', $toDate);
        }

        return $query
            ->selectRaw('branch_id, count(*) as total_orders, sum(total) as total_sales')
            ->groupBy('branch_id')
            ->with('branch:id,name,code')
            ->get()
            ->toArray();
    }
}
