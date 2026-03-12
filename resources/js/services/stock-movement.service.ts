import { apiGet } from '@/lib/api';
import type { StockMovement, Product } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

export interface StockMovementRow extends StockMovement {
    previous_stock?: number | null;
    new_stock?: number | null;
    product?: Product;
}

export interface StockMovementListParams {
    page?: number;
    per_page?: number;
    branch_id?: number;
    product_id?: number;
}

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export async function fetchStockMovements(params?: StockMovementListParams): Promise<PaginatedResponse<StockMovementRow>> {
    const res = await apiGet<{ success?: boolean; message?: string; data?: unknown }>('/stock-movements', params as Record<string, number | undefined>);
    if (!(res as { success?: boolean }).success) throw new Error((res as { message?: string }).message || 'Error al cargar movimientos');
    const raw = (res as { data?: PaginatedResponse<StockMovementRow> | StockMovementRow[] }).data;
    const data: StockMovementRow[] = Array.isArray((raw as PaginatedResponse<StockMovementRow>)?.data)
        ? (raw as PaginatedResponse<StockMovementRow>).data
        : (Array.isArray(raw) ? (raw as StockMovementRow[]) : []);
    const meta = raw && typeof raw === 'object' && 'meta' in raw ? (raw as PaginatedResponse<StockMovementRow>).meta : defaultMeta;
    const links = raw && typeof raw === 'object' && 'links' in raw ? (raw as PaginatedResponse<StockMovementRow>).links : defaultLinks;
    return { data, meta, links };
}
