"use client";

import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, ClipboardList, Package, ShoppingBag, Store, TrendingUp, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { formatCurrency, formatDate, startOfMonthDate, todayDate } from '@/lib/report-utils';
import { fetchBranches } from '@/services/branch.service';
import { fetchDashboardSummary } from '@/services/dashboard.service';
import type { BreadcrumbItem } from '@/types';
import type { Branch, DashboardSummary } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

const defaultFilters = {
    from_date: startOfMonthDate(),
    to_date: todayDate(),
    branch_id: null as number | null,
};

const salesChartConfig = {
    total_sales: {
        label: 'Ventas',
        color: 'var(--chart-1)',
    },
    total_orders: {
        label: 'Pedidos',
        color: 'var(--chart-2)',
    },
} as const;

const branchChartConfig = {
    total_sales: {
        label: 'Ventas',
        color: 'var(--chart-3)',
    },
} as const;

export default function Dashboard() {
    const [filters, setFilters] = useState(defaultFilters);
    const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const [dashboardData, branchData] = await Promise.all([
                fetchDashboardSummary(appliedFilters),
                fetchBranches({ per_page: 100 }),
            ]);
            setSummary(dashboardData);
            setBranches(branchData.data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar el dashboard');
        } finally {
            setLoading(false);
        }
    }, [appliedFilters]);

    useEffect(() => {
        load();
    }, [load]);

    if (loading && !summary) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Dashboard" />
                <div className="flex h-full flex-1 flex-col gap-4 p-4">
                    <Skeleton className="h-36 rounded-xl" />
                    <div className="grid gap-4 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((item) => (
                            <Skeleton key={item} className="h-28 rounded-xl" />
                        ))}
                    </div>
                    <Skeleton className="h-80 rounded-xl" />
                </div>
            </AppLayout>
        );
    }

    if (error) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Dashboard" />
                <div className="flex h-full flex-1 flex-col items-center justify-center gap-4 p-4">
                    <p className="text-destructive">{error}</p>
                    <Button type="button" onClick={load}>Reintentar</Button>
                </div>
            </AppLayout>
        );
    }

    if (!summary) {
        return null;
    }

    const overview = summary.overview;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto p-4">
                <Card className="border-border/70 bg-gradient-to-br from-background via-background to-muted/60">
                    <CardHeader className="gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div className="space-y-2">
                            <CardTitle className="text-2xl">Panel operativo</CardTitle>
                            <CardDescription>
                                Vista consolidada de ventas, pedidos y alertas entre {summary.filters.from_date} y {summary.filters.to_date}.
                            </CardDescription>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                            <Input
                                type="date"
                                value={filters.from_date}
                                onChange={(event) => setFilters((current) => ({ ...current, from_date: event.target.value }))}
                            />
                            <Input
                                type="date"
                                value={filters.to_date}
                                onChange={(event) => setFilters((current) => ({ ...current, to_date: event.target.value }))}
                            />
                            <Select
                                value={filters.branch_id ? String(filters.branch_id) : 'all'}
                                onValueChange={(value) => setFilters((current) => ({ ...current, branch_id: value === 'all' ? null : Number(value) }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Sucursal" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todas las sucursales</SelectItem>
                                    {branches.map((branch) => (
                                        <SelectItem key={branch.id} value={String(branch.id)}>
                                            {branch.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="flex gap-2">
                                <Button type="button" className="flex-1" onClick={() => setAppliedFilters(filters)} disabled={loading}>
                                    Aplicar
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setFilters(defaultFilters);
                                        setAppliedFilters(defaultFilters);
                                    }}
                                    disabled={loading}
                                >
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/reports/sales">Reporte de ventas</Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/reports/orders">Reporte de pedidos</Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/reports/stock-low">Stock bajo</Link>
                        </Button>
                    </CardContent>
                </Card>

                {summary.alerts.length > 0 ? (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {summary.alerts.map((alert) => (
                            <Card key={alert.title} className="border-amber-200 bg-amber-50/60">
                                <CardHeader className="pb-2">
                                    <CardTitle className="flex items-center gap-2 text-base">
                                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                                        {alert.title}
                                    </CardTitle>
                                    <CardDescription>{alert.message}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={alert.href}>Abrir</Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : null}

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <MetricCard title="Ventas" value={formatCurrency(overview.total_sales)} helper="Total cobrado en el rango" icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />} />
                    <MetricCard title="Ticket promedio" value={formatCurrency(overview.average_ticket)} helper="Promedio por venta" icon={<ShoppingBag className="h-4 w-4 text-muted-foreground" />} />
                    <MetricCard title="Pedidos" value={overview.total_orders} helper={`Pendientes: ${overview.pending_orders_count} · Pagados: ${overview.paid_orders_count}`} icon={<ClipboardList className="h-4 w-4 text-muted-foreground" />} />
                    <MetricCard title="Clientes y productos" value={`${overview.total_customers} / ${overview.total_products}`} helper={`Stock bajo: ${overview.low_stock_products_count}`} icon={<Users className="h-4 w-4 text-muted-foreground" />} />
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Ritmo de ventas</CardTitle>
                            <CardDescription>Ventas y pedidos diarios del rango aplicado</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {summary.sales_chart.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Sin ventas en el rango seleccionado.</p>
                            ) : (
                                <ChartContainer config={salesChartConfig} className="h-[320px] w-full">
                                    <LineChart data={summary.sales_chart}>
                                        <CartesianGrid vertical={false} />
                                        <XAxis dataKey="date" tickFormatter={(value) => formatDate(value).replace(/ de /g, ' ')} />
                                        <YAxis yAxisId="sales" orientation="left" tickFormatter={(value) => formatCurrency(value)} />
                                        <YAxis yAxisId="orders" orientation="right" allowDecimals={false} />
                                        <ChartTooltip
                                            content={
                                                <ChartTooltipContent
                                                    formatter={(value, name) =>
                                                        name === 'total_sales'
                                                            ? formatCurrency(Number(value))
                                                            : String(value)
                                                    }
                                                />
                                            }
                                        />
                                        <Bar yAxisId="orders" dataKey="total_orders" fill="var(--color-total_orders)" radius={4} />
                                        <Line yAxisId="sales" type="monotone" dataKey="total_sales" stroke="var(--color-total_sales)" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Desglose rapido</CardTitle>
                            <CardDescription>Estados de pago y pedido en el rango</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <BreakdownList
                                title="Pagos"
                                items={summary.sales_breakdown.payment_status.map((item) => ({
                                    label: item.payment_status ?? 'N/A',
                                    value: `${item.total_orders} pedidos`,
                                    amount: formatCurrency(item.total_sales),
                                }))}
                            />
                            <BreakdownList
                                title="Pedidos"
                                items={summary.sales_breakdown.order_status.map((item) => ({
                                    label: item.status ?? 'N/A',
                                    value: `${item.total_orders} pedidos`,
                                    amount: formatCurrency(item.total_sales),
                                }))}
                            />
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Store className="h-4 w-4 text-muted-foreground" />
                                Ventas por sucursal
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {summary.sales_by_branch.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Sin datos por sucursal.</p>
                            ) : (
                                <ChartContainer config={branchChartConfig} className="h-[300px] w-full">
                                    <BarChart data={summary.sales_by_branch}>
                                        <CartesianGrid vertical={false} />
                                        <XAxis dataKey="branch_name" />
                                        <YAxis tickFormatter={(value) => formatCurrency(value)} />
                                        <ChartTooltip content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />} />
                                        <Bar dataKey="total_sales" fill="var(--color-total_sales)" radius={6} />
                                    </BarChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-muted-foreground" />
                                Top productos
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {summary.top_products.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Sin productos vendidos.</p>
                            ) : (
                                <div className="space-y-3">
                                    {summary.top_products.map((product) => (
                                        <div key={`${product.product_id}-${product.product_sku}`} className="flex items-center justify-between gap-4 text-sm">
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">{product.product_name}</p>
                                                <p className="text-muted-foreground">{product.total_quantity_sold} uds</p>
                                            </div>
                                            <span className="shrink-0 font-semibold">
                                                {formatCurrency(product.total_revenue)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Pedidos recientes</CardTitle>
                            <CardDescription>Ultimos movimientos dentro del rango aplicado</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/reports/orders">Ver reporte</Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {summary.recent_orders.length === 0 ? (
                            <p className="text-sm text-muted-foreground">Sin pedidos recientes.</p>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Pedido</TableHead>
                                        <TableHead>Fecha</TableHead>
                                        <TableHead>Cliente</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead>Pago</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {summary.recent_orders.map((order) => (
                                        <TableRow key={order.id}>
                                            <TableCell className="font-medium">{order.order_number}</TableCell>
                                            <TableCell>{formatDate(order.ordered_at)}</TableCell>
                                            <TableCell>
                                                {order.customer ? `${order.customer.first_name} ${order.customer.last_name}` : '—'}
                                            </TableCell>
                                            <TableCell>{order.status}</TableCell>
                                            <TableCell>{order.payment_status}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(order.total, order.currency)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

function MetricCard({
    title,
    value,
    helper,
    icon,
}: {
    title: string;
    value: string | number;
    helper: string;
    icon: ReactNode;
}) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{helper}</p>
            </CardContent>
        </Card>
    );
}

function BreakdownList({
    title,
    items,
}: {
    title: string;
    items: Array<{ label: string; value: string; amount: string }>;
}) {
    return (
        <div className="space-y-3">
            <h3 className="text-sm font-semibold">{title}</h3>
            {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin datos.</p>
            ) : (
                items.map((item) => (
                    <div key={`${title}-${item.label}`} className="flex items-center justify-between text-sm">
                        <div>
                            <p className="font-medium">{item.label}</p>
                            <p className="text-muted-foreground">{item.value}</p>
                        </div>
                        <span className="font-semibold">{item.amount}</span>
                    </div>
                ))
            )}
        </div>
    );
}
