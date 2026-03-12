import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { Category } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

export interface CategoryListParams {
    page?: number;
    per_page?: number;
    tree?: boolean;
    active_only?: boolean;
}

export async function fetchCategories(params?: CategoryListParams): Promise<PaginatedResponse<Category> | Category[]> {
    const res = await apiGet<PaginatedResponse<Category> | Category[]>('/categories', params as Record<string, unknown>);
    if (!res.success || res.data == null) throw new Error(res.message || 'Error al cargar categorías');
    return res.data as PaginatedResponse<Category> | Category[];
}

export async function fetchCategory(id: number): Promise<Category> {
    const res = await apiGet<Category>(`/categories/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'Categoría no encontrada');
    return res.data as Category;
}

export interface CategoryFormData {
    parent_id?: number | null;
    name: string;
    slug?: string;
    description?: string;
    sort_order?: number;
    is_active?: boolean;
}

export async function createCategory(data: CategoryFormData): Promise<Category> {
    const res = await apiPost<Category>('/categories', data);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al crear categoría');
    return res.data as Category;
}

export async function updateCategory(id: number, data: Partial<CategoryFormData>): Promise<Category> {
    const res = await apiPut<Category>(`/categories/${id}`, data);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al actualizar categoría');
    return res.data as Category;
}

export async function deleteCategory(id: number): Promise<void> {
    const res = await apiDelete(`/categories/${id}`);
    if (!res.success) throw new Error(res.message || 'Error al eliminar categoría');
}
