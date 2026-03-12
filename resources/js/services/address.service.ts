import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { Address } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

export interface AddressListParams {
    page?: number;
    per_page?: number;
    customer_id?: number;
    user_id?: number;
    type?: string;
}

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export async function fetchAddresses(params?: AddressListParams): Promise<PaginatedResponse<Address>> {
    const res = await apiGet<PaginatedResponse<Address> | { success?: boolean; message?: string; data?: unknown }>('/addresses', params as Record<string, unknown>);
    if (!(res as { success?: boolean }).success) throw new Error((res as { message?: string }).message || 'Error al cargar direcciones');
    const raw = (res as { data?: PaginatedResponse<Address> | Address[] }).data;
    const data: Address[] = Array.isArray(raw?.data) ? (raw as PaginatedResponse<Address>).data : (Array.isArray(raw) ? (raw as Address[]) : []);
    const meta = raw && typeof raw === 'object' && 'meta' in raw ? (raw as PaginatedResponse<Address>).meta : defaultMeta;
    const links = raw && typeof raw === 'object' && 'links' in raw ? (raw as PaginatedResponse<Address>).links : defaultLinks;
    return { data, meta, links };
}

export async function fetchAddress(id: number): Promise<Address> {
    const res = await apiGet<Address>(`/addresses/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'Dirección no encontrada');
    return res.data as Address;
}

export interface AddressFormData {
    company_id?: number;
    customer_id?: number | null;
    user_id?: number | null;
    type: string;
    recipient_name: string;
    phone: string;
    country: string;
    state?: string | null;
    city: string;
    district?: string | null;
    address_line_1: string;
    address_line_2?: string | null;
    reference?: string | null;
    postal_code?: string | null;
    is_default?: boolean;
}

export async function createAddress(data: AddressFormData): Promise<Address> {
    const res = await apiPost<Address>('/addresses', data);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al crear dirección');
    return res.data as Address;
}

export async function updateAddress(id: number, data: Partial<AddressFormData>): Promise<Address> {
    const res = await apiPut<Address>(`/addresses/${id}`, data);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al actualizar dirección');
    return res.data as Address;
}

export async function deleteAddress(id: number): Promise<void> {
    const res = await apiDelete(`/addresses/${id}`);
    if (!res.success) throw new Error(res.message || 'Error al eliminar dirección');
}
