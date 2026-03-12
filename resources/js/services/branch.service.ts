import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { Branch } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

export interface BranchListParams {
    page?: number;
    per_page?: number;
}

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export async function fetchBranches(params?: BranchListParams): Promise<PaginatedResponse<Branch>> {
    const res = await apiGet<PaginatedResponse<Branch> | { success?: boolean; message?: string; data?: unknown }>('/branches', params as Record<string, number | undefined>);
    if (!(res as { success?: boolean }).success) throw new Error((res as { message?: string }).message || 'Error al cargar sucursales');
    const raw = (res as { data?: PaginatedResponse<Branch> | Branch[] }).data;
    const data: Branch[] = Array.isArray(raw?.data) ? (raw as PaginatedResponse<Branch>).data : (Array.isArray(raw) ? (raw as Branch[]) : []);
    const meta = raw && typeof raw === 'object' && 'meta' in raw ? (raw as PaginatedResponse<Branch>).meta : defaultMeta;
    const links = raw && typeof raw === 'object' && 'links' in raw ? (raw as PaginatedResponse<Branch>).links : defaultLinks;
    return { data, meta, links };
}

export async function fetchBranch(id: number): Promise<Branch> {
    const res = await apiGet<Branch>(`/branches/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'Sucursal no encontrada');
    return res.data as Branch;
}

export interface BranchFormData {
    company_id: number;
    name: string;
    code?: string;
    address?: string;
    phone?: string;
    email?: string;
    manager_name?: string;
    is_main?: boolean;
    is_active?: boolean;
}

export async function createBranch(data: BranchFormData): Promise<Branch> {
    const res = await apiPost<Branch>('/branches', data);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al crear sucursal');
    return res.data as Branch;
}

export async function updateBranch(id: number, data: Partial<BranchFormData>): Promise<Branch> {
    const res = await apiPut<Branch>(`/branches/${id}`, data);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al actualizar sucursal');
    return res.data as Branch;
}

export async function deleteBranch(id: number): Promise<void> {
    const res = await apiDelete(`/branches/${id}`);
    if (!res.success) throw new Error(res.message || 'Error al eliminar sucursal');
}
