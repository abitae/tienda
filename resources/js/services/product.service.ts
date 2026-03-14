import { apiDelete, apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Product } from '@/types/entities';

export interface ProductListParams {
    page?: number;
    per_page?: number;
    category_id?: number;
    status?: string;
    featured?: boolean;
    active_only?: boolean;
    search?: string;
}

export async function fetchProducts(params?: ProductListParams): Promise<PaginatedResponse<Product>> {
    const res = await apiGet<PaginatedResponse<Product> | Product[]>('/products', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar productos');
}

export async function fetchProduct(id: number): Promise<Product> {
    const res = await apiGet<Product>(`/products/${id}`);

    return requireData(res, 'Producto no encontrado');
}

export interface ProductFormData {
    company_id?: number;
    category_id?: number | null;
    name: string;
    slug?: string | null;
    short_description?: string | null;
    description?: string | null;
    sku: string;
    barcode?: string | null;
    brand_id?: number | null;
    brand?: string | null;
    price: number;
    sale_price?: number | null;
    cost_price?: number | null;
    tax_rate?: number | null;
    weight?: number | null;
    length?: number | null;
    width?: number | null;
    height?: number | null;
    is_active?: boolean;
    featured?: boolean;
    track_stock?: boolean;
    allow_backorders?: boolean;
    requires_shipping?: boolean;
    status?: string;
    seo_title?: string | null;
    seo_description?: string | null;
    tag_ids?: number[] | null;
    images?: Array<{
        image_path: string;
        alt_text?: string | null;
        sort_order?: number;
        is_main?: boolean;
    }>;
}

export async function createProduct(payload: ProductFormData): Promise<Product> {
    const res = await apiPost<Product>('/products', payload);

    return requireData(res, 'Error al crear producto');
}

export async function updateProduct(id: number, payload: Partial<ProductFormData>): Promise<Product> {
    const res = await apiPut<Product>(`/products/${id}`, payload);

    return requireData(res, 'Error al actualizar producto');
}

export async function deleteProduct(id: number): Promise<void> {
    const res = await apiDelete<true>(`/products/${id}`);
    requireData(res, 'Error al eliminar producto');
}
