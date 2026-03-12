import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { Tag } from '@/types/entities';
import type { ApiResponse, PaginatedResponse } from '@/types/api';

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export interface TagListParams {
    page?: number;
    per_page?: number;
}

export async function fetchTagsPaginated(params?: TagListParams): Promise<PaginatedResponse<Tag>> {
    const res = await apiGet<PaginatedResponse<Tag> | { success?: boolean; message?: string; data?: unknown }>('/tags', params as Record<string, number | undefined>);
    if (!(res as { success?: boolean }).success) throw new Error((res as { message?: string }).message || 'Error al cargar etiquetas');
    const raw = (res as { data?: PaginatedResponse<Tag> | Tag[] }).data;
    const data: Tag[] = Array.isArray(raw?.data) ? (raw as PaginatedResponse<Tag>).data : (Array.isArray(raw) ? (raw as Tag[]) : []);
    const meta = raw && typeof raw === 'object' && 'meta' in raw ? (raw as PaginatedResponse<Tag>).meta : defaultMeta;
    const links = raw && typeof raw === 'object' && 'links' in raw ? (raw as PaginatedResponse<Tag>).links : defaultLinks;
    return { data, meta, links };
}

export async function fetchTags(params?: { per_page?: number }): Promise<Tag[]> {
    const res = await apiGet<ApiResponse<Tag[] | { data: Tag[] }>>('/tags', params as Record<string, number | undefined>);
    if (!res?.success) throw new Error((res as { message?: string })?.message || 'Error al cargar etiquetas');
    const raw = (res as { data?: Tag[] | { data: Tag[] } }).data;
    return Array.isArray(raw) ? raw : (Array.isArray(raw?.data) ? raw.data : []);
}

export async function fetchTag(id: number): Promise<Tag> {
    const res = await apiGet<Tag>(`/tags/${id}`);
    if (!res.success || !res.data) throw new Error((res as { message?: string }).message || 'Etiqueta no encontrada');
    return res.data as Tag;
}

export interface TagFormData {
    company_id?: number;
    name: string;
    slug?: string | null;
}

export async function createTag(data: TagFormData): Promise<Tag> {
    const res = await apiPost<Tag>('/tags', data);
    if (!res.success || !res.data) throw new Error((res as { message?: string }).message || 'Error al crear etiqueta');
    return res.data as Tag;
}

export async function updateTag(id: number, data: Partial<TagFormData>): Promise<Tag> {
    const res = await apiPut<Tag>(`/tags/${id}`, data);
    if (!res.success || !res.data) throw new Error((res as { message?: string }).message || 'Error al actualizar etiqueta');
    return res.data as Tag;
}

export async function deleteTag(id: number): Promise<void> {
    const res = await apiDelete(`/tags/${id}`);
    if (!res.success) throw new Error((res as { message?: string }).message || 'Error al eliminar etiqueta');
}
