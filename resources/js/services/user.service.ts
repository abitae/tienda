import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { AuthUser } from '@/types/entities';

export interface UserListParams {
    page?: number;
    per_page?: number;
}

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export async function fetchUsers(params?: UserListParams): Promise<PaginatedResponse<AuthUser>> {
    const res = await apiGet<PaginatedResponse<AuthUser>>('/users', params as Record<string, number | undefined>);

    if (!res.success) {
throw new Error(res.message || 'Error al cargar usuarios');
}

    const raw = res.data as PaginatedResponse<AuthUser> | undefined;
    const data = Array.isArray(raw?.data) ? raw.data : [];

    return { data, meta: raw?.meta ?? defaultMeta, links: raw?.links ?? defaultLinks };
}

export async function fetchUser(id: number): Promise<AuthUser> {
    const res = await apiGet<AuthUser>(`/users/${id}`);

    if (!res.success || !res.data) {
throw new Error(res.message || 'Usuario no encontrado');
}

    return res.data as AuthUser;
}

export interface UserFormData {
    name: string;
    last_name?: string;
    email: string;
    phone?: string;
    password?: string;
    password_confirmation?: string;
    company_id?: number;
    branch_id?: number;
    is_active?: boolean;
    roles?: string[];
}

const KNOWN_ROLES = ['superadmin', 'admin_company', 'manager_branch', 'seller'] as const;
export function getKnownRoles(): string[] {
    return [...KNOWN_ROLES];
}

export async function createUser(data: UserFormData): Promise<AuthUser> {
    const res = await apiPost<AuthUser>('/users', data);

    if (!res.success || !res.data) {
throw new Error(res.message || 'Error al crear usuario');
}

    return res.data as AuthUser;
}

export async function updateUser(id: number, data: Partial<UserFormData>): Promise<AuthUser> {
    const res = await apiPut<AuthUser>(`/users/${id}`, data);

    if (!res.success || !res.data) {
throw new Error(res.message || 'Error al actualizar usuario');
}

    return res.data as AuthUser;
}

export async function deleteUser(id: number): Promise<void> {
    const res = await apiDelete(`/users/${id}`);

    if (!res.success) {
throw new Error(res.message || 'Error al eliminar usuario');
}
}
