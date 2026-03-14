<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductStock;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportService
{
    public const EXPORTABLE_REPORTS = [
        'sales',
        'orders',
        'stock-low',
        'top-products',
        'top-customers',
        'sales-by-branch',
    ];

    public function sales(User $user, array $filters): array
    {
        $filters = $this->normalizeFilters($filters);
        $query = $this->salesOrderQuery($user, $filters);

        $totalSales = round((float) (clone $query)->sum('total'), 2);
        $totalOrders = (clone $query)->count();
        $averageTicket = $totalOrders > 0 ? round($totalSales / $totalOrders, 2) : 0.0;

        $series = (clone $query)
            ->selectRaw('DATE(ordered_at) as report_date, COUNT(*) as total_orders, SUM(total) as total_sales')
            ->groupBy('report_date')
            ->orderBy('report_date')
            ->get()
            ->map(fn ($row) => [
                'date' => $row->report_date,
                'total_orders' => (int) $row->total_orders,
                'total_sales' => round((float) $row->total_sales, 2),
            ])
            ->values()
            ->all();

        $paymentBreakdown = (clone $query)
            ->selectRaw('payment_status, COUNT(*) as total_orders, SUM(total) as total_sales')
            ->groupBy('payment_status')
            ->orderBy('payment_status')
            ->get()
            ->map(fn ($row) => [
                'payment_status' => $row->payment_status,
                'total_orders' => (int) $row->total_orders,
                'total_sales' => round((float) $row->total_sales, 2),
            ])
            ->values()
            ->all();

        $statusBreakdown = (clone $query)
            ->selectRaw('status, COUNT(*) as total_orders, SUM(total) as total_sales')
            ->groupBy('status')
            ->orderBy('status')
            ->get()
            ->map(fn ($row) => [
                'status' => $row->status,
                'total_orders' => (int) $row->total_orders,
                'total_sales' => round((float) $row->total_sales, 2),
            ])
            ->values()
            ->all();

        return [
            'filters' => $filters,
            'summary' => [
                'total_sales' => $totalSales,
                'total_orders' => $totalOrders,
                'average_ticket' => $averageTicket,
                'payment_status_breakdown' => $paymentBreakdown,
                'order_status_breakdown' => $statusBreakdown,
            ],
            'data' => $series,
        ];
    }

    public function ordersReport(User $user, array $filters): array
    {
        $filters = $this->normalizeFilters($filters);
        $perPage = (int) ($filters['per_page'] ?? 15);
        $query = $this->orderQuery($user, $filters)
            ->with(['branch:id,name,code', 'customer:id,first_name,last_name,email'])
            ->orderByDesc('ordered_at')
            ->orderByDesc('id');

        $summaryQuery = $this->orderQuery($user, $filters);
        $summary = [
            'total_sales' => round((float) (clone $summaryQuery)->sum('total'), 2),
            'total_orders' => (clone $summaryQuery)->count(),
            'average_ticket' => 0.0,
            'totals_by_status' => $this->statusCountMap(clone $summaryQuery, 'status'),
            'totals_by_payment_status' => $this->statusCountMap(clone $summaryQuery, 'payment_status'),
        ];
        $summary['average_ticket'] = $summary['total_orders'] > 0
            ? round($summary['total_sales'] / $summary['total_orders'], 2)
            : 0.0;

        /** @var LengthAwarePaginator $paginator */
        $paginator = $query->paginate($perPage);

        return [
            'filters' => $filters,
            'summary' => $summary,
            'data' => collect($paginator->items())->map(fn (Order $order) => $this->transformOrderRow($order))->all(),
            'meta' => $this->paginationMeta($paginator),
        ];
    }

    public function stockLow(User $user, array $filters): array
    {
        $filters = $this->normalizeFilters($filters);
        $perPage = (int) ($filters['per_page'] ?? 15);
        $query = ProductStock::query()
            ->forUser($user)
            ->lowStock()
            ->with(['product:id,name,sku', 'branch:id,name,code'])
            ->when($filters['branch_id'] !== null, fn (Builder $q) => $q->where('branch_id', $filters['branch_id']))
            ->orderBy('stock')
            ->orderBy('product_id');

        $summaryQuery = ProductStock::query()
            ->forUser($user)
            ->lowStock()
            ->when($filters['branch_id'] !== null, fn (Builder $q) => $q->where('branch_id', $filters['branch_id']));

        /** @var LengthAwarePaginator $paginator */
        $paginator = $query->paginate($perPage);

        return [
            'filters' => $filters,
            'summary' => [
                'low_stock_items' => (clone $summaryQuery)->count(),
                'affected_products' => (clone $summaryQuery)->distinct('product_id')->count('product_id'),
                'affected_branches' => (clone $summaryQuery)->distinct('branch_id')->count('branch_id'),
            ],
            'data' => collect($paginator->items())->map(fn (ProductStock $stock) => $this->transformStockLowRow($stock))->all(),
            'meta' => $this->paginationMeta($paginator),
        ];
    }

    public function topProducts(User $user, array $filters): array
    {
        $filters = $this->normalizeFilters($filters);
        $limit = (int) ($filters['limit'] ?? 10);

        $rows = OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereNull('orders.deleted_at')
            ->when(! $user->isSuperAdmin(), fn (Builder $query) => $query->where('orders.company_id', $user->company_id))
            ->whereIn('orders.status', [
                OrderStatus::CONFIRMED,
                OrderStatus::PROCESSING,
                OrderStatus::SHIPPED,
                OrderStatus::DELIVERED,
            ])
            ->when($filters['from_date'] !== null, fn (Builder $query) => $query->whereDate('orders.ordered_at', '>=', $filters['from_date']))
            ->when($filters['to_date'] !== null, fn (Builder $query) => $query->whereDate('orders.ordered_at', '<=', $filters['to_date']))
            ->when($filters['branch_id'] !== null, fn (Builder $query) => $query->where('orders.branch_id', $filters['branch_id']))
            ->selectRaw('order_items.product_id, order_items.product_name, order_items.product_sku, SUM(order_items.quantity) as total_quantity_sold, SUM(order_items.total) as total_revenue')
            ->groupBy('order_items.product_id', 'order_items.product_name', 'order_items.product_sku')
            ->orderByDesc('total_quantity_sold')
            ->orderByDesc('total_revenue')
            ->limit($limit)
            ->get()
            ->map(fn ($row) => [
                'product_id' => $row->product_id,
                'product_name' => $row->product_name,
                'product_sku' => $row->product_sku,
                'total_quantity_sold' => (int) $row->total_quantity_sold,
                'total_revenue' => round((float) $row->total_revenue, 2),
            ])
            ->values();

        return [
            'filters' => $filters,
            'summary' => [
                'total_products' => $rows->count(),
                'total_quantity_sold' => $rows->sum('total_quantity_sold'),
                'total_revenue' => round((float) $rows->sum('total_revenue'), 2),
            ],
            'data' => $rows->all(),
        ];
    }

    public function topCustomers(User $user, array $filters): array
    {
        $filters = $this->normalizeFilters($filters);
        $limit = (int) ($filters['limit'] ?? 10);

        $aggregates = Order::query()
            ->forUser($user)
            ->whereNotNull('customer_id')
            ->whereNotNull('ordered_at')
            ->whereIn('status', [
                OrderStatus::CONFIRMED,
                OrderStatus::PROCESSING,
                OrderStatus::SHIPPED,
                OrderStatus::DELIVERED,
            ])
            ->when($filters['from_date'] !== null, fn (Builder $query) => $query->whereDate('ordered_at', '>=', $filters['from_date']))
            ->when($filters['to_date'] !== null, fn (Builder $query) => $query->whereDate('ordered_at', '<=', $filters['to_date']))
            ->selectRaw('customer_id, COUNT(*) as total_orders, SUM(total) as total_spent')
            ->groupBy('customer_id')
            ->orderByDesc('total_spent')
            ->orderByDesc('total_orders')
            ->limit($limit)
            ->get();

        $customers = Customer::query()
            ->whereIn('id', $aggregates->pluck('customer_id')->filter()->all())
            ->get()
            ->keyBy('id');

        $rows = $aggregates->map(function ($row) use ($customers) {
            /** @var Customer|null $customer */
            $customer = $customers->get($row->customer_id);

            return [
                'customer_id' => $row->customer_id,
                'customer_name' => trim(($customer?->first_name ?? '') . ' ' . ($customer?->last_name ?? '')) ?: 'N/A',
                'customer_email' => $customer?->email,
                'total_orders' => (int) $row->total_orders,
                'total_spent' => round((float) $row->total_spent, 2),
            ];
        })->values();

        return [
            'filters' => $filters,
            'summary' => [
                'total_customers' => $rows->count(),
                'total_orders' => $rows->sum('total_orders'),
                'total_spent' => round((float) $rows->sum('total_spent'), 2),
            ],
            'data' => $rows->all(),
        ];
    }

    public function salesByBranch(User $user, array $filters): array
    {
        $filters = $this->normalizeFilters($filters);

        $rows = Order::query()
            ->join('branches', 'branches.id', '=', 'orders.branch_id')
            ->whereNull('orders.deleted_at')
            ->when(! $user->isSuperAdmin(), fn (Builder $query) => $query->where('orders.company_id', $user->company_id))
            ->whereIn('orders.payment_status', [PaymentStatus::PAID, PaymentStatus::PARTIALLY_PAID])
            ->when($filters['from_date'] !== null, fn (Builder $query) => $query->whereDate('orders.ordered_at', '>=', $filters['from_date']))
            ->when($filters['to_date'] !== null, fn (Builder $query) => $query->whereDate('orders.ordered_at', '<=', $filters['to_date']))
            ->when($filters['branch_id'] !== null, fn (Builder $query) => $query->where('orders.branch_id', $filters['branch_id']))
            ->selectRaw('orders.branch_id, branches.name as branch_name, COUNT(*) as total_orders, SUM(orders.total) as total_sales')
            ->groupBy('orders.branch_id', 'branches.name')
            ->orderByDesc('total_sales')
            ->get()
            ->map(function ($row) {
                $totalSales = round((float) $row->total_sales, 2);
                $totalOrders = (int) $row->total_orders;

                return [
                    'branch_id' => $row->branch_id,
                    'branch_name' => $row->branch_name,
                    'total_orders' => $totalOrders,
                    'total_sales' => $totalSales,
                    'average_ticket' => $totalOrders > 0 ? round($totalSales / $totalOrders, 2) : 0.0,
                ];
            })
            ->values();

        return [
            'filters' => $filters,
            'summary' => [
                'branches_count' => $rows->count(),
                'total_orders' => $rows->sum('total_orders'),
                'total_sales' => round((float) $rows->sum('total_sales'), 2),
                'average_ticket' => $rows->sum('total_orders') > 0
                    ? round((float) $rows->sum('total_sales') / $rows->sum('total_orders'), 2)
                    : 0.0,
            ],
            'data' => $rows->all(),
        ];
    }

    public function export(User $user, string $report, array $filters, string $format): StreamedResponse|Response
    {
        $reportPayload = match ($report) {
            'sales' => $this->sales($user, $filters),
            'orders' => $this->exportableOrders($user, $filters),
            'stock-low' => $this->exportableStockLow($user, $filters),
            'top-products' => $this->topProducts($user, $filters),
            'top-customers' => $this->topCustomers($user, $filters),
            'sales-by-branch' => $this->salesByBranch($user, $filters),
            default => throw new \InvalidArgumentException("Unsupported report [{$report}]"),
        };

        $definition = $this->reportDefinition($report, $reportPayload);

        return $format === 'csv'
            ? $this->exportCsv($definition)
            : $this->exportPdf($definition);
    }

    protected function normalizeFilters(array $filters): array
    {
        return [
            'from_date' => $filters['from_date'] ?? null,
            'to_date' => $filters['to_date'] ?? null,
            'branch_id' => isset($filters['branch_id']) ? (int) $filters['branch_id'] : null,
            'status' => $filters['status'] ?? null,
            'payment_status' => $filters['payment_status'] ?? null,
            'fulfillment_status' => $filters['fulfillment_status'] ?? null,
            'customer_id' => isset($filters['customer_id']) ? (int) $filters['customer_id'] : null,
            'per_page' => isset($filters['per_page']) ? (int) $filters['per_page'] : 15,
            'limit' => isset($filters['limit']) ? (int) $filters['limit'] : 10,
        ];
    }

    protected function orderQuery(User $user, array $filters): Builder
    {
        return Order::query()
            ->forUser($user)
            ->whereNotNull('ordered_at')
            ->when($filters['from_date'] !== null, fn (Builder $query) => $query->whereDate('ordered_at', '>=', $filters['from_date']))
            ->when($filters['to_date'] !== null, fn (Builder $query) => $query->whereDate('ordered_at', '<=', $filters['to_date']))
            ->when($filters['branch_id'] !== null, fn (Builder $query) => $query->where('branch_id', $filters['branch_id']))
            ->when($filters['status'] !== null, fn (Builder $query) => $query->where('status', $filters['status']))
            ->when($filters['payment_status'] !== null, fn (Builder $query) => $query->where('payment_status', $filters['payment_status']))
            ->when($filters['fulfillment_status'] !== null, fn (Builder $query) => $query->where('fulfillment_status', $filters['fulfillment_status']))
            ->when($filters['customer_id'] !== null, fn (Builder $query) => $query->where('customer_id', $filters['customer_id']));
    }

    protected function salesOrderQuery(User $user, array $filters): Builder
    {
        return $this->orderQuery($user, $filters)
            ->when(
                $filters['payment_status'] === null,
                fn (Builder $query) => $query->whereIn('payment_status', [PaymentStatus::PAID, PaymentStatus::PARTIALLY_PAID])
            );
    }

    protected function transformOrderRow(Order $order): array
    {
        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'status' => $order->status,
            'payment_status' => $order->payment_status,
            'fulfillment_status' => $order->fulfillment_status,
            'currency' => $order->currency,
            'total' => (string) $order->total,
            'ordered_at' => $order->ordered_at?->toIso8601String(),
            'branch_id' => $order->branch_id,
            'branch_name' => $order->branch?->name,
            'customer_id' => $order->customer_id,
            'customer_name' => trim(($order->customer?->first_name ?? '') . ' ' . ($order->customer?->last_name ?? '')) ?: null,
            'customer_email' => $order->customer?->email,
        ];
    }

    protected function transformStockLowRow(ProductStock $stock): array
    {
        return [
            'id' => $stock->id,
            'product_id' => $stock->product_id,
            'product_name' => $stock->product?->name,
            'product_sku' => $stock->product?->sku,
            'branch_id' => $stock->branch_id,
            'branch_name' => $stock->branch?->name,
            'current_stock' => $stock->stock,
            'reserved_stock' => $stock->reserved_stock,
            'available_stock' => $stock->available_quantity,
            'min_stock' => $stock->min_stock,
            'max_stock' => $stock->max_stock,
            'location' => $stock->location,
        ];
    }

    protected function statusCountMap(Builder $query, string $column): array
    {
        return $query
            ->selectRaw("{$column}, COUNT(*) as total")
            ->groupBy($column)
            ->pluck('total', $column)
            ->map(fn ($value) => (int) $value)
            ->toArray();
    }

    protected function paginationMeta(LengthAwarePaginator $paginator): array
    {
        return [
            'current_page' => $paginator->currentPage(),
            'from' => $paginator->firstItem(),
            'last_page' => $paginator->lastPage(),
            'path' => $paginator->path(),
            'per_page' => $paginator->perPage(),
            'to' => $paginator->lastItem(),
            'total' => $paginator->total(),
        ];
    }

    protected function exportableOrders(User $user, array $filters): array
    {
        $report = $this->ordersReport($user, array_merge($filters, ['per_page' => 100]));
        $rows = $this->orderQuery($user, $report['filters'])
            ->with(['branch:id,name,code', 'customer:id,first_name,last_name,email'])
            ->orderByDesc('ordered_at')
            ->get()
            ->map(fn (Order $order) => $this->transformOrderRow($order))
            ->all();
        $report['data'] = $rows;
        unset($report['meta']);

        return $report;
    }

    protected function exportableStockLow(User $user, array $filters): array
    {
        $report = $this->stockLow($user, array_merge($filters, ['per_page' => 100]));
        $rows = ProductStock::query()
            ->forUser($user)
            ->lowStock()
            ->with(['product:id,name,sku', 'branch:id,name,code'])
            ->when(($report['filters']['branch_id'] ?? null) !== null, fn (Builder $query) => $query->where('branch_id', $report['filters']['branch_id']))
            ->orderBy('stock')
            ->get()
            ->map(fn (ProductStock $stock) => $this->transformStockLowRow($stock))
            ->all();
        $report['data'] = $rows;
        unset($report['meta']);

        return $report;
    }

    protected function reportDefinition(string $report, array $payload): array
    {
        return match ($report) {
            'sales' => [
                'title' => 'Reporte de ventas',
                'filename' => 'sales-report',
                'columns' => [
                    'date' => 'Fecha',
                    'total_orders' => 'Pedidos',
                    'total_sales' => 'Ventas',
                ],
                'rows' => $payload['data'],
                'summary' => [
                    'Ventas totales' => $payload['summary']['total_sales'],
                    'Pedidos cobrados' => $payload['summary']['total_orders'],
                    'Ticket promedio' => $payload['summary']['average_ticket'],
                    'Estados de pago' => collect($payload['summary']['payment_status_breakdown'])
                        ->map(fn ($row) => "{$row['payment_status']}: {$row['total_orders']}")
                        ->implode(', '),
                    'Estados de pedido' => collect($payload['summary']['order_status_breakdown'])
                        ->map(fn ($row) => "{$row['status']}: {$row['total_orders']}")
                        ->implode(', '),
                ],
                'filters' => $payload['filters'],
            ],
            'orders' => [
                'title' => 'Reporte de pedidos',
                'filename' => 'orders-report',
                'columns' => [
                    'order_number' => 'Pedido',
                    'status' => 'Estado',
                    'payment_status' => 'Pago',
                    'fulfillment_status' => 'Fulfillment',
                    'branch_name' => 'Sucursal',
                    'customer_name' => 'Cliente',
                    'total' => 'Total',
                    'ordered_at' => 'Fecha',
                ],
                'rows' => $payload['data'],
                'summary' => [
                    'Ventas totales' => $payload['summary']['total_sales'],
                    'Pedidos' => $payload['summary']['total_orders'],
                    'Ticket promedio' => $payload['summary']['average_ticket'],
                ],
                'filters' => $payload['filters'],
            ],
            'stock-low' => [
                'title' => 'Reporte de stock bajo',
                'filename' => 'stock-low-report',
                'columns' => [
                    'product_name' => 'Producto',
                    'product_sku' => 'SKU',
                    'branch_name' => 'Sucursal',
                    'current_stock' => 'Stock actual',
                    'reserved_stock' => 'Reservado',
                    'available_stock' => 'Disponible',
                    'min_stock' => 'Minimo',
                ],
                'rows' => $payload['data'],
                'summary' => [
                    'Items con stock bajo' => $payload['summary']['low_stock_items'],
                    'Productos afectados' => $payload['summary']['affected_products'],
                    'Sucursales afectadas' => $payload['summary']['affected_branches'],
                ],
                'filters' => $payload['filters'],
            ],
            'top-products' => [
                'title' => 'Top productos',
                'filename' => 'top-products-report',
                'columns' => [
                    'product_name' => 'Producto',
                    'product_sku' => 'SKU',
                    'total_quantity_sold' => 'Cantidad vendida',
                    'total_revenue' => 'Facturacion',
                ],
                'rows' => $payload['data'],
                'summary' => [
                    'Productos' => $payload['summary']['total_products'],
                    'Cantidad vendida' => $payload['summary']['total_quantity_sold'],
                    'Facturacion total' => $payload['summary']['total_revenue'],
                ],
                'filters' => $payload['filters'],
            ],
            'top-customers' => [
                'title' => 'Top clientes',
                'filename' => 'top-customers-report',
                'columns' => [
                    'customer_name' => 'Cliente',
                    'customer_email' => 'Email',
                    'total_orders' => 'Pedidos',
                    'total_spent' => 'Total gastado',
                ],
                'rows' => $payload['data'],
                'summary' => [
                    'Clientes' => $payload['summary']['total_customers'],
                    'Pedidos' => $payload['summary']['total_orders'],
                    'Total gastado' => $payload['summary']['total_spent'],
                ],
                'filters' => $payload['filters'],
            ],
            'sales-by-branch' => [
                'title' => 'Ventas por sucursal',
                'filename' => 'sales-by-branch-report',
                'columns' => [
                    'branch_name' => 'Sucursal',
                    'total_orders' => 'Pedidos',
                    'total_sales' => 'Ventas',
                    'average_ticket' => 'Ticket promedio',
                ],
                'rows' => $payload['data'],
                'summary' => [
                    'Sucursales' => $payload['summary']['branches_count'],
                    'Pedidos' => $payload['summary']['total_orders'],
                    'Ventas' => $payload['summary']['total_sales'],
                    'Ticket promedio' => $payload['summary']['average_ticket'],
                ],
                'filters' => $payload['filters'],
            ],
            default => throw new \InvalidArgumentException("Unsupported report [{$report}]"),
        };
    }

    protected function exportCsv(array $definition): StreamedResponse
    {
        $filename = "{$definition['filename']}.csv";

        return response()->streamDownload(function () use ($definition): void {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, [$definition['title']]);
            fputcsv($handle, []);
            fputcsv($handle, ['Filtros']);
            foreach ($definition['filters'] as $key => $value) {
                fputcsv($handle, [$key, $value === null ? '' : (string) $value]);
            }
            fputcsv($handle, []);
            fputcsv($handle, ['Resumen']);
            foreach ($definition['summary'] as $key => $value) {
                fputcsv($handle, [$key, is_scalar($value) ? (string) $value : json_encode($value)]);
            }
            fputcsv($handle, []);
            fputcsv($handle, array_values($definition['columns']));
            foreach ($definition['rows'] as $row) {
                fputcsv($handle, collect(array_keys($definition['columns']))->map(fn ($key) => $row[$key] ?? '')->all());
            }
            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    protected function exportPdf(array $definition): Response
    {
        $pdf = Pdf::loadView('reports.pdf', [
            'title' => $definition['title'],
            'filters' => $definition['filters'],
            'summary' => $definition['summary'],
            'columns' => $definition['columns'],
            'rows' => $definition['rows'],
        ])->setPaper('a4', 'landscape');

        return $pdf->download("{$definition['filename']}.pdf");
    }
}
