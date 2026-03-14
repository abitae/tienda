import { Head, Link } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { ReportSummaryCards } from '@/components/reports/report-summary-cards';
import { ReportToolbar } from '@/components/reports/report-toolbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { fetchCustomers } from '@/services/customer.service';
import { downloadReportExport, fetchOrdersReport } from '@/services/report.service';
import type { BreadcrumbItem } from '@/types';
import type { Branch, Customer } from '@/types/entities';
import type { OrdersReportRow, OrdersReportSummary, ReportFilters, ReportResponse } from '@/types/report';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reportes', href: '/reports/orders' }, { title: 'Pedidos', href: '/reports/orders' }];

const defaultFilters: ReportFilters = {
    from_date: startOfMonthDate(),
    to_date: todayDate(),
    branch_id: null,
    status: null,
    payment_status: null,
    fulfillment_status: null,
    customer_id: null,
    per_page: 15,
};

export default function ReportsOrders() {
    const [filters, setFilters] = useState<ReportFilters>(defaultFilters);
    const [appliedFilters, setAppliedFilters] = useState<ReportFilters>(defaultFilters);
    const [report, setReport] = useState<ReportResponse<OrdersReportRow, OrdersReportSummary> | null>(null);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [customerSearch, setCustomerSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const [reportData, branchData] = await Promise.all([
                fetchOrdersReport(appliedFilters),
                fetchBranches({ per_page: 100 }),
            ]);
            setReport(reportData);
            setBranches(branchData.data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar reporte de pedidos');
        } finally {
            setLoading(false);
        }
    }, [appliedFilters]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        fetchCustomers({ per_page: 100, search: customerSearch || undefined })
            .then((data) => setCustomers(data.data))
            .catch(() => setCustomers([]));
    }, [customerSearch]);

    const summary = report?.summary;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reporte de pedidos" />
            <div className="flex flex-col gap-4 p-4">
                <ReportToolbar
                    loading={loading}
                    onApply={() => setAppliedFilters({ ...filters, per_page: 15 })}
                    onReset={() => {
                        setCustomerSearch('');
                        setFilters(defaultFilters);
                        setAppliedFilters(defaultFilters);
                    }}
                    onExportCsv={() => void downloadReportExport('orders', 'csv', appliedFilters)}
                    onExportPdf={() => void downloadReportExport('orders', 'pdf', appliedFilters)}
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
                        value={filters.status ?? 'all'}
                        onValueChange={(value) => setFilters((current) => ({ ...current, status: value === 'all' ? null : value }))}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Estado" />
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
                    <Select
                        value={filters.payment_status ?? 'all'}
                        onValueChange={(value) => setFilters((current) => ({ ...current, payment_status: value === 'all' ? null : value }))}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Pago" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los pagos</SelectItem>
                            <SelectItem value="pending">pending</SelectItem>
                            <SelectItem value="partially_paid">partially_paid</SelectItem>
                            <SelectItem value="paid">paid</SelectItem>
                            <SelectItem value="refunded">refunded</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select
                        value={filters.fulfillment_status ?? 'all'}
                        onValueChange={(value) => setFilters((current) => ({ ...current, fulfillment_status: value === 'all' ? null : value }))}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Fulfillment" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos</SelectItem>
                            <SelectItem value="pending">pending</SelectItem>
                            <SelectItem value="processing">processing</SelectItem>
                            <SelectItem value="shipped">shipped</SelectItem>
                            <SelectItem value="delivered">delivered</SelectItem>
                        </SelectContent>
                    </Select>
                    <Input
                        type="search"
                        placeholder="Buscar cliente..."
                        value={customerSearch}
                        onChange={(event) => setCustomerSearch(event.target.value)}
                    />
                    <Select
                        value={filters.customer_id ? String(filters.customer_id) : 'all'}
                        onValueChange={(value) => setFilters((current) => ({ ...current, customer_id: value === 'all' ? null : Number(value) }))}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Cliente" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los clientes</SelectItem>
                            {customers.map((customer) => (
                                <SelectItem key={customer.id} value={String(customer.id)}>
                                    {customer.first_name} {customer.last_name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </ReportToolbar>

                {error ? <p className="text-sm text-destructive">{error}</p> : null}

                {loading && !report ? (
                    <Skeleton className="h-[420px] w-full rounded-xl" />
                ) : summary && report ? (
                    <>
                        <ReportSummaryCards
                            items={[
                                { label: 'Ventas totales', value: formatCurrency(summary.total_sales) },
                                { label: 'Pedidos', value: summary.total_orders },
                                { label: 'Ticket promedio', value: formatCurrency(summary.average_ticket) },
                                { label: 'Estados de pago', value: Object.keys(summary.totals_by_payment_status).length },
                            ]}
                        />

                        <Card>
                            <CardHeader>
                                <CardTitle>Pedidos filtrados</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Pedido</TableHead>
                                            <TableHead>Fecha</TableHead>
                                            <TableHead>Cliente</TableHead>
                                            <TableHead>Sucursal</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Pago</TableHead>
                                            <TableHead className="text-right">Total</TableHead>
                                            <TableHead className="text-right">Accion</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {report.data.length > 0 ? report.data.map((order) => (
                                            <TableRow key={order.id}>
                                                <TableCell className="font-medium">{order.order_number}</TableCell>
                                                <TableCell>{formatDate(order.ordered_at)}</TableCell>
                                                <TableCell>{order.customer_name ?? '—'}</TableCell>
                                                <TableCell>{order.branch_name ?? '—'}</TableCell>
                                                <TableCell>{order.status}</TableCell>
                                                <TableCell>{order.payment_status}</TableCell>
                                                <TableCell className="text-right">{formatCurrency(order.total, order.currency)}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild>
                                                        <Link href={`/orders/${order.id}`}>Ver</Link>
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        )) : (
                                            <TableRow>
                                                <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                                                    No hay pedidos para los filtros seleccionados.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </>
                ) : (
                    <p className="text-sm text-muted-foreground">No hay datos para este reporte.</p>
                )}
            </div>
        </AppLayout>
    );
}
