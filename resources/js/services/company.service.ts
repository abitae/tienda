import { apiGet, apiPost, apiPut } from '@/lib/api';
import type { ApiResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/api';
import type { Company } from '@/types/entities';

export interface CompanyListParams {
    page?: number;
    per_page?: number;
}

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

/** List companies (paginated) */
export async function fetchCompanies(params?: CompanyListParams): Promise<PaginatedResponse<Company>> {
    const res = await apiGet<PaginatedResponse<Company>>('/companies', params as Record<string, number | undefined>);

    if (!res?.success) {
throw new Error((res as { message?: string })?.message || 'Error al cargar empresas');
}

    const raw = (res as ApiResponse<PaginatedResponse<Company>>).data;
    const data = Array.isArray(raw?.data) ? raw.data : (Array.isArray(raw) ? (raw as unknown as Company[]) : []);
    const meta = raw && typeof raw === 'object' && 'meta' in raw ? (raw as PaginatedResponse<Company>).meta : defaultMeta;
    const links = raw && typeof raw === 'object' && 'links' in raw ? (raw as PaginatedResponse<Company>).links : defaultLinks;

    return { data, meta, links };
}

/** Get one company */
export async function fetchCompany(id: number): Promise<Company> {
    const res = await apiGet<Company>(`/companies/${id}`);

    if (!res.success || !res.data) {
        throw new Error(res.message || 'Empresa no encontrada');
    }

    return res.data as Company;
}

export interface CompanyFormData {
    name: string;
    legal_name?: string;
    tax_id?: string;
    email?: string;
    phone?: string;
    logo?: string;
    website?: string;
    currency?: string;
    timezone?: string;
    country?: string;
    city?: string;
    address?: string;
    settings?: Record<string, unknown>;
    is_active?: boolean;
}

/** Create company */
export async function createCompany(data: CompanyFormData): Promise<Company> {
    const res = await apiPost<Company>('/companies', data);

    if (!res.success || !res.data) {
        throw new Error(res.message || 'Error al crear empresa');
    }

    return res.data as Company;
}

/** Update company */
export async function updateCompany(id: number, data: Partial<CompanyFormData>): Promise<Company> {
    const res = await apiPut<Company>(`/companies/${id}`, data);

    if (!res.success || !res.data) {
        throw new Error(res.message || 'Error al actualizar empresa');
    }

    return res.data as Company;
}
