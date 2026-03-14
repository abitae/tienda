import { apiDelete, apiGet, apiPost, apiPut, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Category } from '@/types/entities';

export interface CategoryListParams {
    page?: number;
    per_page?: number;
    tree?: boolean;
    active_only?: boolean;
}

export async function fetchCategories(params?: CategoryListParams): Promise<PaginatedResponse<Category> | Category[]> {
    const res = await apiGet<PaginatedResponse<Category> | Category[]>('/categories', sanitizeParams(params));

    return requireData(res, 'Error al cargar categorias');
}

export async function fetchCategory(id: number): Promise<Category> {
    const res = await apiGet<Category>(`/categories/${id}`);

    return requireData(res, 'Categoria no encontrada');
}

export interface CategoryFormData {
    company_id?: number;
    parent_id?: number | null;
    name: string;
    slug?: string;
    description?: string;
    image?: string;
    sort_order?: number;
    seo_title?: string;
    seo_description?: string;
    is_active?: boolean;
}

export async function createCategory(data: CategoryFormData): Promise<Category> {
    const res = await apiPost<Category>('/categories', data);

    return requireData(res, 'Error al crear categoria');
}

export async function updateCategory(id: number, data: Partial<CategoryFormData>): Promise<Category> {
    const res = await apiPut<Category>(`/categories/${id}`, data);

    return requireData(res, 'Error al actualizar categoria');
}

export async function deleteCategory(id: number): Promise<void> {
    const res = await apiDelete<true>(`/categories/${id}`);
    requireData(res, 'Error al eliminar categoria');
}
