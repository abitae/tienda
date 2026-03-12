import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { CompanyPaymentGateway } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';
import type { ApiResponse } from '@/types/api';

export interface CompanyPaymentGatewayListParams {
    page?: number;
    per_page?: number;
    payment_gateway_id?: number;
    environment?: string;
    is_enabled?: boolean;
    is_default?: boolean;
}

export async function fetchCompanyPaymentGateways(params?: CompanyPaymentGatewayListParams): Promise<PaginatedResponse<CompanyPaymentGateway>> {
    const res = await apiGet<ApiResponse & { data: PaginatedResponse<CompanyPaymentGateway> }>('/company-payment-gateways', params as Record<string, unknown>);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al cargar configuración');
    return res.data as PaginatedResponse<CompanyPaymentGateway>;
}

export async function fetchCompanyPaymentGateway(id: number): Promise<CompanyPaymentGateway> {
    const res = await apiGet<ApiResponse & { data: CompanyPaymentGateway }>(`/company-payment-gateways/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'No encontrado');
    return res.data as CompanyPaymentGateway;
}

export async function createCompanyPaymentGateway(body: Record<string, unknown>): Promise<CompanyPaymentGateway> {
    const res = await apiPost<ApiResponse & { data: CompanyPaymentGateway }>('/company-payment-gateways', body);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al crear');
    return res.data as CompanyPaymentGateway;
}

export async function updateCompanyPaymentGateway(id: number, body: Record<string, unknown>): Promise<CompanyPaymentGateway> {
    const res = await apiPut<ApiResponse & { data: CompanyPaymentGateway }>(`/company-payment-gateways/${id}`, body);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al actualizar');
    return res.data as CompanyPaymentGateway;
}

export async function deleteCompanyPaymentGateway(id: number): Promise<void> {
    const res = await apiDelete<ApiResponse>(`/company-payment-gateways/${id}`);
    if (!res.success) throw new Error(res.message || 'Error al eliminar');
}

export async function setDefaultCompanyPaymentGateway(id: number): Promise<CompanyPaymentGateway> {
    const res = await apiPost<ApiResponse & { data: CompanyPaymentGateway }>(`/company-payment-gateways/${id}/set-default`, {});
    if (!res.success || !res.data) throw new Error(res.message || 'Error');
    return res.data as CompanyPaymentGateway;
}

export async function toggleEnabledCompanyPaymentGateway(id: number): Promise<CompanyPaymentGateway> {
    const res = await apiPost<ApiResponse & { data: CompanyPaymentGateway }>(`/company-payment-gateways/${id}/toggle-enabled`, {});
    if (!res.success || !res.data) throw new Error(res.message || 'Error');
    return res.data as CompanyPaymentGateway;
}
