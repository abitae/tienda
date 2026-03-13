"use client";

import { Head, Link } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { fetchDashboardSummary } from '@/services/dashboard.service';
import type { DashboardSummary } from '@/types/entities';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';
import AppLayout from '@/layouts/app-layout';
import {
    Package,
    Users,
    TrendingUp,
    AlertTriangle,
    Building2,
    ClipboardList,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
];

const salesChartConfig = {
    views: {
        label: 'Ventas',
    },
    ventas: {
        label: 'Ventas',
        color: 'var(--chart-1)',
    },
} satisfies ChartConfig;

const salesByBranchChartConfig = {
    ventas: {
        label: 'Ventas',
        color: 'var(--chart-1)',
    },
    pedidos: {
        label: 'Pedidos',
        color: 'var(--chart-2)',
    },
} satisfies ChartConfig;

function formatCurrency(value: number, currency = 'PEN'): string {
    return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency,
    }).format(value);
}

export default function Dashboard() {
    const [data, setData] = useState<DashboardSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const summary = await fetchDashboardSummary();
            setData(summary);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar el dashboard');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    if (loading && !data) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Dashboard" />
                <div className="flex h-full flex-1 flex-col gap-4 p-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="h-28 rounded-xl" />
                        ))}
                    </div>
                    <Skeleton className="h-64 flex-1 rounded-xl" />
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
                    <button
                        type="button"
                        onClick={load}
                        className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
                    >
                        Reintentar
                    </button>
                </div>
            </AppLayout>
        );
    }

    const summary = data!;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto p-4">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Ventas totales</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(summary.total_sales)}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pedidos</CardTitle>
                            <ClipboardList className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summary.total_orders}</div>
                            <p className="text-xs text-muted-foreground">
                                Pendientes: {summary.pending_orders_count} · Pagados: {summary.paid_orders_count}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Clientes</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summary.total_customers}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Productos</CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summary.total_products}</div>
                            {summary.low_stock_products_count > 0 && (
                                <p className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                                    <AlertTriangle className="h-3 w-3" />
                                    {summary.low_stock_products_count} con stock bajo
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {summary.low_stock_products_count > 0 && (
                    <Card className="border-amber-200 dark:border-amber-800">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-sm font-medium">
                                <AlertTriangle className="h-4 w-4 text-amber-600" />
                                Productos con stock bajo
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Link
                                href="/reports/stock-low"
                                className="text-sm text-primary hover:underline"
                            >
                                Ver reporte de stock bajo →
                            </Link>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                    <Card className="py-4 sm:py-0">
                        <CardHeader className="flex flex-col items-stretch border-b p-0 sm:flex-row">
                            <div className="flex flex-1 flex-col justify-center gap-1 px-6 pb-3 sm:pb-0">
                                <CardTitle className="text-base">Ventas por sucursal</CardTitle>
                                <CardDescription>
                                    Total de ventas por sucursal
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="px-2 sm:p-6">
                            {(summary?.sales_by_branch ?? []).length === 0 ? (
                                <p className="text-sm text-muted-foreground">Sin datos</p>
                            ) : (
                                <ChartContainer
                                    config={salesByBranchChartConfig}
                                    className="aspect-auto h-[250px] w-full"
                                >
                                    <BarChart
                                        accessibilityLayer
                                        data={(summary?.sales_by_branch ?? []).map((b) => ({
                                            sucursal: b.branch_name,
                                            ventas: b.total_sales,
                                            pedidos: b.total_orders,
                                        }))}
                                        layout="vertical"
                                        margin={{ left: 12, right: 12 }}
                                    >
                                        <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-muted" />
                                        <XAxis type="number" tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v)} width={80} />
                                        <YAxis type="category" dataKey="sucursal" tickLine={false} axisLine={false} width={100} tickFormatter={(v) => (v.length > 12 ? `${v.slice(0, 12)}…` : v)} tickMargin={8} minTickGap={32} />
                                        <ChartTooltip
                                            content={
                                                <ChartTooltipContent
                                                    className="w-[150px]"
                                                    formatter={(value) => formatCurrency(Number(value))}
                                                />
                                            }
                                        />
                                        <Bar dataKey="ventas" fill="var(--color-ventas)" radius={4} />
                                    </BarChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Top productos</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {summary.top_products.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Sin datos</p>
                            ) : (
                                <ul className="space-y-2">
                                    {(summary?.top_products ?? []).slice(0, 5).map((p) => (
                                        <li
                                            key={p.product_id}
                                            className="flex justify-between text-sm"
                                        >
                                            <span className="truncate">{p.product_name}</span>
                                            <span className="shrink-0 font-medium">
                                                {p.total_quantity_sold} ud · {formatCurrency(p.total_revenue)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Pedidos recientes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {(summary?.recent_orders ?? []).length === 0 ? (
                            <p className="text-sm text-muted-foreground">Sin pedidos recientes</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="pb-2 text-left font-medium">Nº</th>
                                            <th className="pb-2 text-left font-medium">Estado</th>
                                            <th className="pb-2 text-left font-medium">Pago</th>
                                            <th className="pb-2 text-right font-medium">Total</th>
                                            <th className="pb-2 text-right font-medium">Acción</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(summary?.recent_orders ?? []).map((order) => (
                                            <tr key={order.id} className="border-b last:border-0">
                                                <td className="py-2">{order.order_number}</td>
                                                <td className="py-2">
                                                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td className="py-2">
                                                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                                                        {order.payment_status}
                                                    </span>
                                                </td>
                                                <td className="py-2 text-right font-medium">
                                                    {formatCurrency(Number(order.total))}
                                                </td>
                                                <td className="py-2 text-right">
                                                    <Link
                                                        href={`/orders/${order.id}`}
                                                        className="text-primary hover:underline"
                                                    >
                                                        Ver
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {Object.keys(summary?.sales_chart_data ?? {}).length > 0 && (() => {
                    const raw = summary?.sales_chart_data ?? {};
                    const chartData = Object.entries(raw)
                        .sort(([a], [b]) => a.localeCompare(b))
                        .slice(-14)
                        .map(([date, total]) => ({ date, ventas: total }));
                    const totalVentas = chartData.reduce((acc, curr) => acc + curr.ventas, 0);
                    return (
                        <Card className="py-4 sm:py-0">
                            <CardHeader className="flex flex-col items-stretch border-b p-0 sm:flex-row">
                                <div className="flex flex-1 flex-col justify-center gap-1 px-6 pb-3 sm:pb-0">
                                    <CardTitle className="text-base">Ventas por día</CardTitle>
                                    <CardDescription>
                                        Ventas diarias en el período seleccionado
                                    </CardDescription>
                                </div>
                                <div className="flex">
                                    <div className="flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left sm:border-t-0 sm:border-l sm:px-8 sm:py-6">
                                        <span className="text-xs text-muted-foreground">
                                            {salesChartConfig.ventas.label}
                                        </span>
                                        <span className="text-lg leading-none font-bold sm:text-3xl">
                                            {formatCurrency(totalVentas)}
                                        </span>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="px-2 sm:p-6">
                                <ChartContainer
                                    config={salesChartConfig}
                                    className="aspect-auto h-[250px] w-full"
                                >
                                    <LineChart
                                        accessibilityLayer
                                        data={chartData}
                                        margin={{ left: 12, right: 12 }}
                                    >
                                        <CartesianGrid vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            minTickGap={32}
                                            tickFormatter={(value) => {
                                                const date = new Date(value);
                                                return date.toLocaleDateString('es-PE', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                });
                                            }}
                                        />
                                        <ChartTooltip
                                            content={
                                                <ChartTooltipContent
                                                    className="w-[150px]"
                                                    nameKey="views"
                                                    labelFormatter={(value) =>
                                                        new Date(value).toLocaleDateString('es-PE', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                        })
                                                    }
                                                    formatter={(value) => formatCurrency(Number(value))}
                                                />
                                            }
                                        />
                                        <Line
                                            dataKey="ventas"
                                            type="monotone"
                                            stroke="var(--color-ventas)"
                                            strokeWidth={2}
                                            dot={false}
                                        />
                                    </LineChart>
                                </ChartContainer>
                            </CardContent>
                        </Card>
                    );
                })()}
            </div>
        </AppLayout>
    );
}
