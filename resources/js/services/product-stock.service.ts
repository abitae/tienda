import { apiGet } from '@/lib/api';
import type { ProductStock, Product, Branch } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

/** Item as returned by API (uses stock and available_quantity) */
export interface ProductStockRow extends Omit<ProductStock, 'quantity'> {
    stock: number;
    available_quantity?: number;
    product?: Product;
    branch?: Branch;
}

export interface ProductStockListParams {
    page?: number;
    per_page?: number;
    branch_id?: number;
}

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export async function fetchProductStocks(params?: ProductStockListParams): Promise<PaginatedResponse<ProductStockRow>> {
    const res = await apiGet<{ success?: boolean; message?: string; data?: unknown }>('/product-stocks', params as Record<string, number | undefined>);
    if (!(res as { success?: boolean }).success) throw new Error((res as { message?: string }).message || 'Error al cargar stock');
    const raw = (res as { data?: PaginatedResponse<ProductStockRow> | ProductStockRow[] }).data;
    const data: ProductStockRow[] = Array.isArray((raw as PaginatedResponse<ProductStockRow>)?.data)
        ? (raw as PaginatedResponse<ProductStockRow>).data
        : (Array.isArray(raw) ? (raw as ProductStockRow[]) : []);
    const meta = raw && typeof raw === 'object' && 'meta' in raw ? (raw as PaginatedResponse<ProductStockRow>).meta : defaultMeta;
    const links = raw && typeof raw === 'object' && 'links' in raw ? (raw as PaginatedResponse<ProductStockRow>).links : defaultLinks;
    return { data, meta, links };
}
