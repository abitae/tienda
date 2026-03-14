import { apiDelete, apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { BranchPaymentGateway } from '@/types/entities';

export interface BranchPaymentGatewayListParams {
    page?: number;
    per_page?: number;
    branch_id?: number;
}

export async function fetchBranchPaymentGateways(params?: BranchPaymentGatewayListParams): Promise<PaginatedResponse<BranchPaymentGateway>> {
    const res = await apiGet<PaginatedResponse<BranchPaymentGateway> | BranchPaymentGateway[]>('/branch-payment-gateways', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar');
}

export async function fetchBranchPaymentGateway(id: number): Promise<BranchPaymentGateway> {
    const res = await apiGet<BranchPaymentGateway>(`/branch-payment-gateways/${id}`);

    return requireData(res, 'No encontrado');
}

export async function createBranchPaymentGateway(body: Record<string, unknown>): Promise<BranchPaymentGateway> {
    const res = await apiPost<BranchPaymentGateway>('/branch-payment-gateways', body);

    return requireData(res, 'Error al crear');
}

export async function updateBranchPaymentGateway(id: number, body: Record<string, unknown>): Promise<BranchPaymentGateway> {
    const res = await apiPut<BranchPaymentGateway>(`/branch-payment-gateways/${id}`, body);

    return requireData(res, 'Error al actualizar');
}

export async function deleteBranchPaymentGateway(id: number): Promise<void> {
    const res = await apiDelete<true>(`/branch-payment-gateways/${id}`);
    requireData(res, 'Error al eliminar');
}

export async function setDefaultBranchPaymentGateway(id: number): Promise<BranchPaymentGateway> {
    const res = await apiPost<BranchPaymentGateway>(`/branch-payment-gateways/${id}/set-default`, {});

    return requireData(res, 'Error');
}

export async function toggleEnabledBranchPaymentGateway(id: number): Promise<BranchPaymentGateway> {
    const res = await apiPost<BranchPaymentGateway>(`/branch-payment-gateways/${id}/toggle-enabled`, {});

    return requireData(res, 'Error');
}
