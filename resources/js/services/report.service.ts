import { apiGet } from '@/lib/api';

export interface StockLowItem {
    id: number;
    product_id: number;
    branch_id: number;
    quantity: number;
    min_stock: number | null;
    product?: { name: string; sku: string };
    branch?: { name: string };
}

/** API returns the array directly in data */
export async function fetchStockLowReport(branch_id?: number): Promise<StockLowItem[]> {
    const params = branch_id != null ? { branch_id } : {};
    const res = await apiGet<StockLowItem[]>('/reports/stock-low', params as Record<string, number>);
    if (!res.success) throw new Error(res.message || 'Error al cargar reporte');
    return Array.isArray(res.data) ? res.data : [];
}
