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
import { fetchBranches } from '@/services/branch.service';
import { downloadReportExport, fetchSalesByBranchReport } from '@/services/report.service';
import type { BreadcrumbItem } from '@/types';
import type { Branch } from '@/types/entities';
import type { ReportFilters, ReportResponse, SalesByBranchReportRow, SalesByBranchReportSummary } from '@/types/report';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reportes', href: '/reports/sales-by-branch' }, { title: 'Ventas por sucursal', href: '/reports/sales-by-branch' }];

const defaultFilters: ReportFilters = {
    from_date: startOfMonthDate(),
    to_date: todayDate(),
    branch_id: null,
};

const chartConfig = {
    total_sales: {
        label: 'Ventas',
        color: 'var(--chart-3)',
    },
} as const;

export default function ReportsSalesByBranch() {
    const [filters, setFilters] = useState<ReportFilters>(defaultFilters);
    const [appliedFilters, setAppliedFilters] = useState<ReportFilters>(defaultFilters);
    const [report, setReport] = useState<ReportResponse<SalesByBranchReportRow, SalesByBranchReportSummary> | null>(null);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const [reportData, branchData] = await Promise.all([
                fetchSalesByBranchReport(appliedFilters),
                fetchBranches({ per_page: 100 }),
            ]);
            setReport(reportData);
            setBranches(branchData.data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar ventas por sucursal');
        } finally {
            setLoading(false);
        }
    }, [appliedFilters]);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ventas por sucursal" />
            <div className="flex flex-col gap-4 p-4">
                <ReportToolbar
                    loading={loading}
                    onApply={() => setAppliedFilters(filters)}
                    onReset={() => {
                        setFilters(defaultFilters);
                        setAppliedFilters(defaultFilters);
                    }}
                    onExportCsv={() => void downloadReportExport('sales-by-branch', 'csv', appliedFilters)}
                    onExportPdf={() => void downloadReportExport('sales-by-branch', 'pdf', appliedFilters)}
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
                </ReportToolbar>

                {error ? <p className="text-sm text-destructive">{error}</p> : null}

                {loading && !report ? (
                    <Skeleton className="h-[420px] w-full rounded-xl" />
                ) : report ? (
                    <>
                        <ReportSummaryCards
                            items={[
                                { label: 'Sucursales', value: report.summary.branches_count },
                                { label: 'Pedidos', value: report.summary.total_orders },
                                { label: 'Ventas', value: formatCurrency(report.summary.total_sales) },
                                { label: 'Ticket promedio', value: formatCurrency(report.summary.average_ticket) },
                            ]}
                        />

                        <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Comparativo por sucursal</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ChartContainer config={chartConfig} className="h-[320px] w-full">
                                        <BarChart data={report.data}>
                                            <CartesianGrid vertical={false} />
                                            <XAxis dataKey="branch_name" />
                                            <YAxis tickFormatter={(value) => formatCurrency(value)} />
                                            <ChartTooltip content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />} />
                                            <Bar dataKey="total_sales" fill="var(--color-total_sales)" radius={6} />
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
                                                <TableHead>Sucursal</TableHead>
                                                <TableHead className="text-right">Pedidos</TableHead>
                                                <TableHead className="text-right">Ventas</TableHead>
                                                <TableHead className="text-right">Ticket</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {report.data.length > 0 ? report.data.map((row) => (
                                                <TableRow key={row.branch_id}>
                                                    <TableCell className="font-medium">{row.branch_name}</TableCell>
                                                    <TableCell className="text-right">{row.total_orders}</TableCell>
                                                    <TableCell className="text-right">{formatCurrency(row.total_sales)}</TableCell>
                                                    <TableCell className="text-right">{formatCurrency(row.average_ticket)}</TableCell>
                                                </TableRow>
                                            )) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                                                        No hay datos para este rango.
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
