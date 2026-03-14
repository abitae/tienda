import { apiDelete, apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Brand } from '@/types/entities';

export interface BrandListParams {
    page?: number;
    per_page?: number;
    active_only?: boolean;
    search?: string;
}

export interface BrandFormData {
    company_id?: number;
    name: string;
    slug?: string | null;
    description?: string | null;
    logo?: string | null;
    cover_image?: string | null;
    is_active?: boolean;
    is_featured?: boolean;
    sort_order?: number;
    seo_title?: string | null;
    seo_description?: string | null;
}

export async function fetchBrands(params?: BrandListParams): Promise<PaginatedResponse<Brand>> {
    const res = await apiGet<PaginatedResponse<Brand> | Brand[]>('/brands', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar marcas');
}

export async function fetchBrand(id: number): Promise<Brand> {
    const res = await apiGet<Brand>(`/brands/${id}`);

    return requireData(res, 'Marca no encontrada');
}

export async function createBrand(payload: BrandFormData): Promise<Brand> {
    const res = await apiPost<Brand>('/brands', payload);

    return requireData(res, 'Error al crear marca');
}

export async function updateBrand(id: number, payload: Partial<BrandFormData>): Promise<Brand> {
    const res = await apiPut<Brand>(`/brands/${id}`, payload);

    return requireData(res, 'Error al actualizar marca');
}

export async function deleteBrand(id: number): Promise<void> {
    const res = await apiDelete<true>(`/brands/${id}`);
    requireData(res, 'Error al eliminar marca');
}
