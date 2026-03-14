import { apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Customer } from '@/types/entities';

export interface CustomerListParams {
    page?: number;
    per_page?: number;
    search?: string;
    active_only?: boolean;
}

export async function fetchCustomers(params?: CustomerListParams): Promise<PaginatedResponse<Customer>> {
    const res = await apiGet<PaginatedResponse<Customer> | Customer[]>('/customers', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar clientes');
}

export async function fetchCustomer(id: number): Promise<Customer> {
    const res = await apiGet<Customer>(`/customers/${id}`);

    return requireData(res, 'Cliente no encontrado');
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

    return requireData(res, 'Error al crear cliente');
}

export async function updateCustomer(id: number, data: Partial<CustomerFormData>): Promise<Customer> {
    const res = await apiPut<Customer>(`/customers/${id}`, data);

    return requireData(res, 'Error al actualizar cliente');
}
