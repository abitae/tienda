import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { Customer } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

export interface CustomerListParams {
    page?: number;
    per_page?: number;
    search?: string;
    active_only?: boolean;
}

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export async function fetchCustomers(params?: CustomerListParams): Promise<PaginatedResponse<Customer>> {
    const res = await apiGet<PaginatedResponse<Customer> | { success?: boolean; message?: string; data?: unknown }>('/customers', params as Record<string, unknown>);
    if (!(res as { success?: boolean }).success) throw new Error((res as { message?: string }).message || 'Error al cargar clientes');
    const raw = (res as { data?: PaginatedResponse<Customer> | Customer[] }).data;
    const data: Customer[] = Array.isArray(raw?.data) ? (raw as PaginatedResponse<Customer>).data : (Array.isArray(raw) ? (raw as Customer[]) : []);
    const meta = raw && typeof raw === 'object' && 'meta' in raw ? (raw as PaginatedResponse<Customer>).meta : defaultMeta;
    const links = raw && typeof raw === 'object' && 'links' in raw ? (raw as PaginatedResponse<Customer>).links : defaultLinks;
    return { data, meta, links };
}

export async function fetchCustomer(id: number): Promise<Customer> {
    const res = await apiGet<Customer>(`/customers/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'Cliente no encontrado');
    return res.data as Customer;
}

export interface CustomerFormData {
    company_id?: number;
    first_name: string;
    last_name: string;
    document_type: string;
    document_number: string;
    email?: string | null;
    phone?: string | null;
    birth_date?: string | null;
    gender?: string | null;
    notes?: string | null;
    is_active?: boolean;
}

export async function createCustomer(data: CustomerFormData): Promise<Customer> {
    const res = await apiPost<Customer>('/customers', data);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al crear cliente');
    return res.data as Customer;
}

export async function updateCustomer(id: number, data: Partial<CustomerFormData>): Promise<Customer> {
    const res = await apiPut<Customer>(`/customers/${id}`, data);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al actualizar cliente');
    return res.data as Customer;
}
