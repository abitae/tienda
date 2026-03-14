import { apiDelete, apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Branch } from '@/types/entities';

export interface BranchListParams {
    page?: number;
    per_page?: number;
}

export async function fetchBranches(params?: BranchListParams): Promise<PaginatedResponse<Branch>> {
    const res = await apiGet<PaginatedResponse<Branch> | Branch[]>('/branches', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar sucursales');
}

export async function fetchBranch(id: number): Promise<Branch> {
    const res = await apiGet<Branch>(`/branches/${id}`);

    return requireData(res, 'Sucursal no encontrada');
}

export interface BranchFormData {
    company_id: number;
    name: string;
    code?: string;
    address?: string;
    phone?: string;
    email?: string;
    manager_name?: string;
    latitude?: number | null;
    longitude?: number | null;
    is_main?: boolean;
    is_active?: boolean;
}

export async function createBranch(data: BranchFormData): Promise<Branch> {
    const res = await apiPost<Branch>('/branches', data);

    return requireData(res, 'Error al crear sucursal');
}

export async function updateBranch(id: number, data: Partial<BranchFormData>): Promise<Branch> {
    const res = await apiPut<Branch>(`/branches/${id}`, data);

    return requireData(res, 'Error al actualizar sucursal');
}

export async function deleteBranch(id: number): Promise<void> {
    const res = await apiDelete<true>(`/branches/${id}`);
    requireData(res, 'Error al eliminar sucursal');
}
