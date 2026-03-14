import { apiGet, normalizePaginated, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Product, StockMovement } from '@/types/entities';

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

export async function fetchStockMovements(params?: StockMovementListParams): Promise<PaginatedResponse<StockMovementRow>> {
    const res = await apiGet<PaginatedResponse<StockMovementRow> | StockMovementRow[]>('/stock-movements', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar movimientos');
}
