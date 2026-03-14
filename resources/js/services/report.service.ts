import { api, apiGet } from '@/lib/api';
import type {
    OrdersReportRow,
    OrdersReportSummary,
    ReportFilters,
    ReportResponse,
    SalesByBranchReportRow,
    SalesByBranchReportSummary,
    SalesReportSummary,
    SalesSeriesRow,
    StockLowReportRow,
    StockLowReportSummary,
    TopCustomersReportRow,
    TopCustomersReportSummary,
    TopProductsReportRow,
    TopProductsReportSummary,
} from '@/types/report';

export type ReportSlug =
    | 'sales'
    | 'orders'
    | 'stock-low'
    | 'top-products'
    | 'top-customers'
    | 'sales-by-branch';

export type ReportFormat = 'csv' | 'pdf';

export async function fetchSalesReport(params?: ReportFilters): Promise<ReportResponse<SalesSeriesRow, SalesReportSummary>> {
    return getReport('/reports/sales', params);
}

export async function fetchOrdersReport(params?: ReportFilters): Promise<ReportResponse<OrdersReportRow, OrdersReportSummary>> {
    return getReport('/reports/orders', params);
}

export async function fetchStockLowReport(params?: ReportFilters): Promise<ReportResponse<StockLowReportRow, StockLowReportSummary>> {
    return getReport('/reports/stock-low', params);
}

export async function fetchTopProductsReport(params?: ReportFilters): Promise<ReportResponse<TopProductsReportRow, TopProductsReportSummary>> {
    return getReport('/reports/top-products', params);
}

export async function fetchTopCustomersReport(params?: ReportFilters): Promise<ReportResponse<TopCustomersReportRow, TopCustomersReportSummary>> {
    return getReport('/reports/top-customers', params);
}

export async function fetchSalesByBranchReport(params?: ReportFilters): Promise<ReportResponse<SalesByBranchReportRow, SalesByBranchReportSummary>> {
    return getReport('/reports/sales-by-branch', params);
}

export async function downloadReportExport(report: ReportSlug, format: ReportFormat, params?: ReportFilters): Promise<void> {
    const response = await api.get(`/reports/${report}/export/${format}`, {
        params,
        responseType: 'blob',
    });

    const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'application/octet-stream',
    });

    const url = window.URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    const disposition = String(response.headers['content-disposition'] ?? '');
    const fileNameMatch = disposition.match(/filename="?([^"]+)"?/i);
    link.href = url;
    link.download = fileNameMatch?.[1] ?? `${report}.${format}`;
    window.document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
}

async function getReport<TData, TSummary>(url: string, params?: ReportFilters): Promise<ReportResponse<TData, TSummary>> {
    const res = await apiGet<ReportResponse<TData, TSummary>>(url, params as Record<string, string | number | boolean | undefined>);

    if (!res.success || !res.data) {
        throw new Error(res.message || 'Error al cargar reporte');
    }

    return res.data as ReportResponse<TData, TSummary>;
}
