import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { formatCurrency, startOfMonthDate, todayDate } from '@/lib/report-utils';
import { downloadReportExport, fetchTopCustomersReport } from '@/services/report.service';
import type { BreadcrumbItem } from '@/types';
import type { ReportFilters, ReportResponse, TopCustomersReportRow, TopCustomersReportSummary } from '@/types/report';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reportes', href: '/reports/top-customers' }, { title: 'Top clientes', href: '/reports/top-customers' }];

const defaultFilters: ReportFilters = {
    from_date: startOfMonthDate(),
    to_date: todayDate(),
    limit: 10,
};

const chartConfig = {
    total_spent: {
        label: 'Total gastado',
        color: 'var(--chart-2)',
    },
} as const;

export default function ReportsTopCustomers() {
    const [filters, setFilters] = useState<ReportFilters>(defaultFilters);
    const [appliedFilters, setAppliedFilters] = useState<ReportFilters>(defaultFilters);
    const [report, setReport] = useState<ReportResponse<TopCustomersReportRow, TopCustomersReportSummary> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            setReport(await fetchTopCustomersReport(appliedFilters));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar top clientes');
        } finally {
            setLoading(false);
        }
    }, [appliedFilters]);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Top clientes" />
            <div className="flex flex-col gap-4 p-4">
                <ReportToolbar
                    loading={loading}
                    onApply={() => setAppliedFilters(filters)}
                    onReset={() => {
                        setFilters(defaultFilters);
                        setAppliedFilters(defaultFilters);
                    }}
                    onExportCsv={() => void downloadReportExport('top-customers', 'csv', appliedFilters)}
                    onExportPdf={() => void downloadReportExport('top-customers', 'pdf', appliedFilters)}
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
                        value={String(filters.limit ?? 10)}
                        onValueChange={(value) => setFilters((current) => ({ ...current, limit: Number(value) }))}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Top N" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="5">Top 5</SelectItem>
                            <SelectItem value="10">Top 10</SelectItem>
                            <SelectItem value="20">Top 20</SelectItem>
                        </SelectContent>
                    </Select>
                </ReportToolbar>

                {error ? <p className="text-sm text-destructive">{error}</p> : null}

                {loading && !report ? (
                    <Skeleton className="h-[420px] w-full rounded-xl" />
                ) : report ? (
                    <>
                        <ReportSummaryCards
                            items={[
                                { label: 'Clientes', value: report.summary.total_customers },
                                { label: 'Pedidos', value: report.summary.total_orders },
                                { label: 'Total gastado', value: formatCurrency(report.summary.total_spent) },
                            ]}
                        />

                        <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Clientes por facturacion</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ChartContainer config={chartConfig} className="h-[320px] w-full">
                                        <BarChart data={report.data}>
                                            <CartesianGrid vertical={false} />
                                            <XAxis dataKey="customer_name" tickFormatter={(value) => value.slice(0, 10)} />
                                            <YAxis tickFormatter={(value) => formatCurrency(value)} />
                                            <ChartTooltip content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />} />
                                            <Bar dataKey="total_spent" fill="var(--color-total_spent)" radius={6} />
                                        </BarChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Detalle</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Cliente</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead className="text-right">Pedidos</TableHead>
                                                <TableHead className="text-right">Total gastado</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {report.data.length > 0 ? report.data.map((row) => (
                                                <TableRow key={row.customer_id ?? row.customer_name}>
                                                    <TableCell className="font-medium">{row.customer_name}</TableCell>
                                                    <TableCell>{row.customer_email ?? '—'}</TableCell>
                                                    <TableCell className="text-right">{row.total_orders}</TableCell>
                                                    <TableCell className="text-right">{formatCurrency(row.total_spent)}</TableCell>
                                                </TableRow>
                                            )) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                                                        No hay clientes para este rango.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </div>
                    </>
                ) : (
                    <p className="text-sm text-muted-foreground">No hay datos para mostrar.</p>
                )}
            </div>
        </AppLayout>
    );
}
