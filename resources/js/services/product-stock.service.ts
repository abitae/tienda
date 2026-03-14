import { apiGet, normalizePaginated, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Branch, Product, ProductStock } from '@/types/entities';

export interface ProductStockRow extends ProductStock {
    product?: Product;
    branch?: Branch;
}

export interface ProductStockListParams {
    page?: number;
    per_page?: number;
    branch_id?: number;
}

export async function fetchProductStocks(params?: ProductStockListParams): Promise<PaginatedResponse<ProductStockRow>> {
    const res = await apiGet<PaginatedResponse<ProductStockRow> | ProductStockRow[]>('/product-stocks', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar stock');
}
