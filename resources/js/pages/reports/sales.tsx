import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { ReportSummaryCards } from '@/components/reports/report-summary-cards';
import { ReportToolbar } from '@/components/reports/report-toolbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import AppLayout from '@/layouts/app-layout';
import { todayDate, startOfMonthDate, formatCurrency } from '@/lib/report-utils';
import { fetchBranches } from '@/services/branch.service';
import { downloadReportExport, fetchSalesReport } from '@/services/report.service';
import type { BreadcrumbItem } from '@/types';
import type { Branch } from '@/types/entities';
import type { ReportFilters, ReportResponse, SalesReportSummary, SalesSeriesRow } from '@/types/report';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reportes', href: '/reports/sales' }, { title: 'Ventas', href: '/reports/sales' }];

const defaultFilters: ReportFilters = {
    from_date: startOfMonthDate(),
    to_date: todayDate(),
    branch_id: null,
    payment_status: null,
    status: null,
};

const salesChartConfig = {
    total_sales: {
        label: 'Ventas',
        color: 'var(--chart-1)',
    },
} as const;

const orderChartConfig = {
    total_orders: {
        label: 'Pedidos',
        color: 'var(--chart-2)',
    },
} as const;

export default function ReportsSales() {
    const [filters, setFilters] = useState<ReportFilters>(defaultFilters);
    const [appliedFilters, setAppliedFilters] = useState<ReportFilters>(defaultFilters);
    const [report, setReport] = useState<ReportResponse<SalesSeriesRow, SalesReportSummary> | null>(null);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const [reportData, branchesData] = await Promise.all([
                fetchSalesReport(appliedFilters),
                fetchBranches({ per_page: 100 }),
            ]);
            setReport(reportData);
            setBranches(branchesData.data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar reporte de ventas');
        } finally {
            setLoading(false);
        }
    }, [appliedFilters]);

    useEffect(() => {
        load();
    }, [load]);

    const summary = report?.summary;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reporte de ventas" />
            <div className="flex flex-col gap-4 p-4">
                <ReportToolbar
                    loading={loading}
                    onApply={() => setAppliedFilters(filters)}
                    onReset={() => {
                        setFilters(defaultFilters);
                        setAppliedFilters(defaultFilters);
                    }}
                    onExportCsv={() => void downloadReportExport('sales', 'csv', appliedFilters)}
                    onExportPdf={() => void downloadReportExport('sales', 'pdf', appliedFilters)}
                >
                    <Input
                        type="date"
                        value={filters.from_date ?? ''}
                        onChange={(event) => setFilters((current) => ({ ...current, from_date: event.target.value || null }))}
                    />
                    <Input
                        type="date"
                        value={filters.to_date ?? ''}
                        onChange={(event) => setFilters((current) => ({ ...current, to_date: event.target.value || null }))}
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
                    <Select
                        value={filters.payment_status ?? 'all'}
                        onValueChange={(value) => setFilters((current) => ({ ...current, payment_status: value === 'all' ? null : value }))}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Estado de pago" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los pagos</SelectItem>
                            <SelectItem value="paid">paid</SelectItem>
                            <SelectItem value="partially_paid">partially_paid</SelectItem>
                            <SelectItem value="pending">pending</SelectItem>
                            <SelectItem value="refunded">refunded</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select
                        value={filters.status ?? 'all'}
                        onValueChange={(value) => setFilters((current) => ({ ...current, status: value === 'all' ? null : value }))}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Estado de pedido" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los estados</SelectItem>
                            <SelectItem value="pending">pending</SelectItem>
                            <SelectItem value="confirmed">confirmed</SelectItem>
                            <SelectItem value="processing">processing</SelectItem>
                            <SelectItem value="shipped">shipped</SelectItem>
                            <SelectItem value="delivered">delivered</SelectItem>
                            <SelectItem value="cancelled">cancelled</SelectItem>
                        </SelectContent>
                    </Select>
                </ReportToolbar>

                {error ? <p className="text-sm text-destructive">{error}</p> : null}

                {loading && !report ? (
                    <Skeleton className="h-[420px] w-full rounded-xl" />
                ) : summary ? (
                    <>
                        <ReportSummaryCards
                            items={[
                                { label: 'Ventas totales', value: formatCurrency(summary.total_sales) },
                                { label: 'Pedidos cobrados', value: summary.total_orders },
                                { label: 'Ticket promedio', value: formatCurrency(summary.average_ticket) },
                            ]}
                        />

                        <div className="grid gap-4 xl:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Ventas por dia</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ChartContainer config={salesChartConfig} className="h-[280px] w-full">
                                        <LineChart data={report?.data ?? []}>
                                            <CartesianGrid vertical={false} />
                                            <XAxis
                                                dataKey="date"
                                                tickFormatter={(value) => new Date(value).toLocaleDateString('es-PE', { month: 'short', day: 'numeric' })}
                                            />
                                            <YAxis tickFormatter={(value) => formatCurrency(value)} />
                                            <ChartTooltip
                                                content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />}
                                            />
                                            <Line type="monotone" dataKey="total_sales" stroke="var(--color-total_sales)" strokeWidth={2} dot={false} />
                                        </LineChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Pedidos por dia</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ChartContainer config={orderChartConfig} className="h-[280px] w-full">
                                        <BarChart data={report?.data ?? []}>
                                            <CartesianGrid vertical={false} />
                                            <XAxis
                                                dataKey="date"
                                                tickFormatter={(value) => new Date(value).toLocaleDateString('es-PE', { month: 'short', day: 'numeric' })}
                                            />
                                            <YAxis allowDecimals={false} />
                                            <ChartTooltip content={<ChartTooltipContent />} />
                                            <Bar dataKey="total_orders" fill="var(--color-total_orders)" radius={6} />
                                        </BarChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="grid gap-4 xl:grid-cols-2">
                            <BreakdownCard
                                title="Desglose por pago"
                                rows={summary.payment_status_breakdown.map((row) => ({
                                    label: row.payment_status ?? 'N/A',
                                    orders: row.total_orders,
                                    amount: row.total_sales,
                                }))}
                            />
                            <BreakdownCard
                                title="Desglose por estado"
                                rows={summary.order_status_breakdown.map((row) => ({
                                    label: row.status ?? 'N/A',
                                    orders: row.total_orders,
                                    amount: row.total_sales,
                                }))}
                            />
                        </div>
                    </>
                ) : (
                    <p className="text-sm text-muted-foreground">No hay datos para el rango seleccionado.</p>
                )}
            </div>
        </AppLayout>
    );
}

function BreakdownCard({
    title,
    rows,
}: {
    title: string;
    rows: Array<{ label: string; orders: number; amount: number }>;
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
                {rows.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sin datos.</p>
                ) : (
                    <div className="space-y-3">
                        {rows.map((row) => (
                            <div key={row.label} className="flex items-center justify-between text-sm">
                                <div>
                                    <p className="font-medium">{row.label}</p>
                                    <p className="text-muted-foreground">{row.orders} pedidos</p>
                                </div>
                                <span className="font-semibold">{formatCurrency(row.amount)}</span>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
