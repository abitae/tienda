import { Head, Link } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ReportSummaryCards } from '@/components/reports/report-summary-cards';
import { ReportToolbar } from '@/components/reports/report-toolbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { fetchBranches } from '@/services/branch.service';
import { downloadReportExport, fetchStockLowReport } from '@/services/report.service';
import type { BreadcrumbItem } from '@/types';
import type { Branch } from '@/types/entities';
import type { ReportFilters, ReportResponse, StockLowReportRow, StockLowReportSummary } from '@/types/report';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Reportes', href: '/reports/stock-low' },
    { title: 'Stock bajo', href: '/reports/stock-low' },
];

const defaultFilters: ReportFilters = {
    branch_id: null,
    per_page: 15,
};

export default function ReportsStockLow() {
    const [filters, setFilters] = useState<ReportFilters>(defaultFilters);
    const [appliedFilters, setAppliedFilters] = useState<ReportFilters>(defaultFilters);
    const [report, setReport] = useState<ReportResponse<StockLowReportRow, StockLowReportSummary> | null>(null);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const [reportData, branchData] = await Promise.all([
                fetchStockLowReport(appliedFilters),
                fetchBranches({ per_page: 100 }),
            ]);
            setReport(reportData);
            setBranches(branchData.data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar reporte');
        } finally {
            setLoading(false);
        }
    }, [appliedFilters]);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reporte stock bajo" />
            <div className="flex flex-col gap-4 p-4">
                <ReportToolbar
                    loading={loading}
                    onApply={() => setAppliedFilters(filters)}
                    onReset={() => {
                        setFilters(defaultFilters);
                        setAppliedFilters(defaultFilters);
                    }}
                    onExportCsv={() => void downloadReportExport('stock-low', 'csv', appliedFilters)}
                    onExportPdf={() => void downloadReportExport('stock-low', 'pdf', appliedFilters)}
                >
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
                        value={String(filters.per_page ?? 15)}
                        onValueChange={(value) => setFilters((current) => ({ ...current, per_page: Number(value) }))}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Items" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="15">15 filas</SelectItem>
                            <SelectItem value="30">30 filas</SelectItem>
                            <SelectItem value="50">50 filas</SelectItem>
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
                                { label: 'Items con stock bajo', value: report.summary.low_stock_items },
                                { label: 'Productos afectados', value: report.summary.affected_products },
                                { label: 'Sucursales afectadas', value: report.summary.affected_branches },
                            ]}
                        />

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                                    Productos con stock bajo
                                </CardTitle>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href="/product-stocks">Ver stock por sucursal</Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Producto</TableHead>
                                            <TableHead>SKU</TableHead>
                                            <TableHead>Sucursal</TableHead>
                                            <TableHead className="text-right">Actual</TableHead>
                                            <TableHead className="text-right">Reservado</TableHead>
                                            <TableHead className="text-right">Disponible</TableHead>
                                            <TableHead className="text-right">Minimo</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {report.data.length > 0 ? report.data.map((row) => (
                                            <TableRow key={row.id}>
                                                <TableCell className="font-medium">{row.product_name ?? '—'}</TableCell>
                                                <TableCell>{row.product_sku ?? '—'}</TableCell>
                                                <TableCell>{row.branch_name ?? '—'}</TableCell>
                                                <TableCell className="text-right">{row.current_stock}</TableCell>
                                                <TableCell className="text-right">{row.reserved_stock}</TableCell>
                                                <TableCell className="text-right">{row.available_stock}</TableCell>
                                                <TableCell className="text-right">{row.min_stock ?? '—'}</TableCell>
                                            </TableRow>
                                        )) : (
                                            <TableRow>
                                                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                                                    No hay productos con stock bajo.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </>
                ) : (
                    <p className="text-sm text-muted-foreground">No hay datos para mostrar.</p>
                )}
            </div>
        </AppLayout>
    );
}
