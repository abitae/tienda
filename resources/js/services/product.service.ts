import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { Product } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

export interface ProductListParams {
    page?: number;
    per_page?: number;
    category_id?: number;
    status?: string;
    featured?: boolean;
    active_only?: boolean;
    search?: string;
}

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export async function fetchProducts(params?: ProductListParams): Promise<PaginatedResponse<Product>> {
    const res = await apiGet<PaginatedResponse<Product> | { success?: boolean; message?: string; data?: unknown }>('/products', params as Record<string, unknown>);
    if (!(res as { success?: boolean }).success) throw new Error((res as { message?: string }).message || 'Error al cargar productos');
    const raw = (res as { data?: PaginatedResponse<Product> | Product[] }).data;
    const data: Product[] = Array.isArray(raw?.data) ? (raw as PaginatedResponse<Product>).data : (Array.isArray(raw) ? (raw as Product[]) : []);
    const meta = raw && typeof raw === 'object' && 'meta' in raw ? (raw as PaginatedResponse<Product>).meta : defaultMeta;
    const links = raw && typeof raw === 'object' && 'links' in raw ? (raw as PaginatedResponse<Product>).links : defaultLinks;
    return { data, meta, links };
}

export async function fetchProduct(id: number): Promise<Product> {
    const res = await apiGet<Product>(`/products/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'Producto no encontrado');
    return res.data as Product;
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
}

export async function createProduct(payload: ProductFormData): Promise<Product> {
    const res = await apiPost<Product>('/products', payload);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al crear producto');
    return res.data as Product;
}

export async function updateProduct(id: number, payload: Partial<ProductFormData>): Promise<Product> {
    const res = await apiPut<Product>(`/products/${id}`, payload);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al actualizar producto');
    return res.data as Product;
}

export async function deleteProduct(id: number): Promise<void> {
    const res = await apiDelete(`/products/${id}`);
    if (!res.success) throw new Error(res.message || 'Error al eliminar producto');
}
