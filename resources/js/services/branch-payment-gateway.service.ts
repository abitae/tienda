import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { BranchPaymentGateway } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';
import type { ApiResponse } from '@/types/api';

export interface BranchPaymentGatewayListParams {
    page?: number;
    per_page?: number;
    branch_id?: number;
}

export async function fetchBranchPaymentGateways(params?: BranchPaymentGatewayListParams): Promise<PaginatedResponse<BranchPaymentGateway>> {
    const res = await apiGet<ApiResponse & { data: PaginatedResponse<BranchPaymentGateway> }>('/branch-payment-gateways', params as Record<string, unknown>);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al cargar');
    return res.data as PaginatedResponse<BranchPaymentGateway>;
}

export async function fetchBranchPaymentGateway(id: number): Promise<BranchPaymentGateway> {
    const res = await apiGet<ApiResponse & { data: BranchPaymentGateway }>(`/branch-payment-gateways/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'No encontrado');
    return res.data as BranchPaymentGateway;
}

export async function createBranchPaymentGateway(body: Record<string, unknown>): Promise<BranchPaymentGateway> {
    const res = await apiPost<ApiResponse & { data: BranchPaymentGateway }>('/branch-payment-gateways', body);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al crear');
    return res.data as BranchPaymentGateway;
}

export async function updateBranchPaymentGateway(id: number, body: Record<string, unknown>): Promise<BranchPaymentGateway> {
    const res = await apiPut<ApiResponse & { data: BranchPaymentGateway }>(`/branch-payment-gateways/${id}`, body);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al actualizar');
    return res.data as BranchPaymentGateway;
}

export async function deleteBranchPaymentGateway(id: number): Promise<void> {
    const res = await apiDelete<ApiResponse>(`/branch-payment-gateways/${id}`);
    if (!res.success) throw new Error(res.message || 'Error al eliminar');
}

export async function setDefaultBranchPaymentGateway(id: number): Promise<BranchPaymentGateway> {
    const res = await apiPost<ApiResponse & { data: BranchPaymentGateway }>(`/branch-payment-gateways/${id}/set-default`, {});
    if (!res.success || !res.data) throw new Error(res.message || 'Error');
    return res.data as BranchPaymentGateway;
}

export async function toggleEnabledBranchPaymentGateway(id: number): Promise<BranchPaymentGateway> {
    const res = await apiPost<ApiResponse & { data: BranchPaymentGateway }>(`/branch-payment-gateways/${id}/toggle-enabled`, {});
    if (!res.success || !res.data) throw new Error(res.message || 'Error');
    return res.data as BranchPaymentGateway;
}
