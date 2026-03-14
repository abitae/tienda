export interface ReportFilters {
    from_date?: string | null;
    to_date?: string | null;
    branch_id?: number | null;
    status?: string | null;
    payment_status?: string | null;
    fulfillment_status?: string | null;
    customer_id?: number | null;
    per_page?: number;
    limit?: number;
}

export interface ReportMeta {
    current_page: number;
    from: number | null;
    last_page: number;
    path: string;
    per_page: number;
    to: number | null;
    total: number;
}

export interface ReportResponse<TData, TSummary> {
    filters: ReportFilters;
    summary: TSummary;
    data: TData[];
    meta?: ReportMeta;
}

export interface SalesBreakdownRow {
    total_orders: number;
    total_sales: number;
    payment_status?: string;
    status?: string;
}

export interface SalesSeriesRow {
    date: string;
    total_orders: number;
    total_sales: number;
}

export interface SalesReportSummary {
    total_sales: number;
    total_orders: number;
    average_ticket: number;
    payment_status_breakdown: SalesBreakdownRow[];
    order_status_breakdown: SalesBreakdownRow[];
}

export interface OrdersReportRow {
    id: number;
    order_number: string;
    status: string;
    payment_status: string;
    fulfillment_status: string;
    currency: string;
    total: string;
    ordered_at?: string | null;
    branch_id: number | null;
    branch_name?: string | null;
    customer_id?: number | null;
    customer_name?: string | null;
    customer_email?: string | null;
}

export interface OrdersReportSummary {
    total_sales: number;
    total_orders: number;
    average_ticket: number;
    totals_by_status: Record<string, number>;
    totals_by_payment_status: Record<string, number>;
}

export interface StockLowReportRow {
    id: number;
    product_id: number;
    product_name?: string | null;
    product_sku?: string | null;
    branch_id: number;
    branch_name?: string | null;
    current_stock: number;
    reserved_stock: number;
    available_stock: number;
    min_stock: number | null;
    max_stock?: number | null;
    location?: string | null;
}

export interface StockLowReportSummary {
    low_stock_items: number;
    affected_products: number;
    affected_branches: number;
}

export interface TopProductsReportRow {
    product_id: number | null;
    product_name: string;
    product_sku?: string | null;
    total_quantity_sold: number;
    total_revenue: number;
}

export interface TopProductsReportSummary {
    total_products: number;
    total_quantity_sold: number;
    total_revenue: number;
}

export interface TopCustomersReportRow {
    customer_id: number | null;
    customer_name: string;
    customer_email?: string | null;
    total_orders: number;
    total_spent: number;
}

export interface TopCustomersReportSummary {
    total_customers: number;
    total_orders: number;
    total_spent: number;
}

export interface SalesByBranchReportRow {
    branch_id: number;
    branch_name: string;
    total_orders: number;
    total_sales: number;
    average_ticket: number;
}

export interface SalesByBranchReportSummary {
    branches_count: number;
    total_orders: number;
    total_sales: number;
    average_ticket: number;
}
