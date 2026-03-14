import { apiDelete, apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Tag } from '@/types/entities';

export interface TagListParams {
    page?: number;
    per_page?: number;
}

export async function fetchTagsPaginated(params?: TagListParams): Promise<PaginatedResponse<Tag>> {
    const res = await apiGet<PaginatedResponse<Tag> | Tag[]>('/tags', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar etiquetas');
}

export async function fetchTags(params?: { per_page?: number }): Promise<Tag[]> {
    const res = await apiGet<PaginatedResponse<Tag> | Tag[]>('/tags', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar etiquetas').data;
}

export async function fetchTag(id: number): Promise<Tag> {
    const res = await apiGet<Tag>(`/tags/${id}`);

    return requireData(res, 'Etiqueta no encontrada');
}

export interface TagFormData {
    company_id?: number;
    name: string;
    slug?: string | null;
}

export async function createTag(data: TagFormData): Promise<Tag> {
    const res = await apiPost<Tag>('/tags', data);

    return requireData(res, 'Error al crear etiqueta');
}

export async function updateTag(id: number, data: Partial<TagFormData>): Promise<Tag> {
    const res = await apiPut<Tag>(`/tags/${id}`, data);

    return requireData(res, 'Error al actualizar etiqueta');
}

export async function deleteTag(id: number): Promise<void> {
    const res = await apiDelete<true>(`/tags/${id}`);
    requireData(res, 'Error al eliminar etiqueta');
}
