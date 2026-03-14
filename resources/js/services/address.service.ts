import { apiDelete, apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Address } from '@/types/entities';

export interface AddressListParams {
    page?: number;
    per_page?: number;
    customer_id?: number;
    user_id?: number;
    type?: string;
}

export async function fetchAddresses(params?: AddressListParams): Promise<PaginatedResponse<Address>> {
    const res = await apiGet<PaginatedResponse<Address> | Address[]>('/addresses', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar direcciones');
}

export async function fetchAddress(id: number): Promise<Address> {
    const res = await apiGet<Address>(`/addresses/${id}`);

    return requireData(res, 'Direccion no encontrada');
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

    return requireData(res, 'Error al crear direccion');
}

export async function updateAddress(id: number, data: Partial<AddressFormData>): Promise<Address> {
    const res = await apiPut<Address>(`/addresses/${id}`, data);

    return requireData(res, 'Error al actualizar direccion');
}

export async function deleteAddress(id: number): Promise<void> {
    const res = await apiDelete<true>(`/addresses/${id}`);
    requireData(res, 'Error al eliminar direccion');
}
