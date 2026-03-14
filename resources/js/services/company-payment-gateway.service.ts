import { apiDelete, apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { CompanyPaymentGateway } from '@/types/entities';

export interface CompanyPaymentGatewayListParams {
    page?: number;
    per_page?: number;
    payment_gateway_id?: number;
    environment?: string;
    is_enabled?: boolean;
    is_default?: boolean;
}

export async function fetchCompanyPaymentGateways(params?: CompanyPaymentGatewayListParams): Promise<PaginatedResponse<CompanyPaymentGateway>> {
    const res = await apiGet<PaginatedResponse<CompanyPaymentGateway> | CompanyPaymentGateway[]>('/company-payment-gateways', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar configuracion');
}

export async function fetchCompanyPaymentGateway(id: number): Promise<CompanyPaymentGateway> {
    const res = await apiGet<CompanyPaymentGateway>(`/company-payment-gateways/${id}`);

    return requireData(res, 'No encontrado');
}

export async function createCompanyPaymentGateway(body: Record<string, unknown>): Promise<CompanyPaymentGateway> {
    const res = await apiPost<CompanyPaymentGateway>('/company-payment-gateways', body);

    return requireData(res, 'Error al crear');
}

export async function updateCompanyPaymentGateway(id: number, body: Record<string, unknown>): Promise<CompanyPaymentGateway> {
    const res = await apiPut<CompanyPaymentGateway>(`/company-payment-gateways/${id}`, body);

    return requireData(res, 'Error al actualizar');
}

export async function deleteCompanyPaymentGateway(id: number): Promise<void> {
    const res = await apiDelete<true>(`/company-payment-gateways/${id}`);
    requireData(res, 'Error al eliminar');
}

export async function setDefaultCompanyPaymentGateway(id: number): Promise<CompanyPaymentGateway> {
    const res = await apiPost<CompanyPaymentGateway>(`/company-payment-gateways/${id}/set-default`, {});

    return requireData(res, 'Error');
}

export async function toggleEnabledCompanyPaymentGateway(id: number): Promise<CompanyPaymentGateway> {
    const res = await apiPost<CompanyPaymentGateway>(`/company-payment-gateways/${id}/toggle-enabled`, {});

    return requireData(res, 'Error');
}
