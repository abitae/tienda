import { apiGet, apiPost } from '@/lib/api';
import type { PaymentIntent } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';
import type { ApiResponse } from '@/types/api';

export interface PaymentIntentListParams {
    page?: number;
    per_page?: number;
    order_id?: number;
    status?: string;
}

export async function fetchPaymentIntents(params?: PaymentIntentListParams): Promise<PaginatedResponse<PaymentIntent>> {
    const res = await apiGet<ApiResponse & { data: PaginatedResponse<PaymentIntent> }>('/payment-intents', params as Record<string, unknown>);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al cargar intents');
    return res.data as PaginatedResponse<PaymentIntent>;
}

export async function fetchPaymentIntent(id: number): Promise<PaymentIntent> {
    const res = await apiGet<ApiResponse & { data: PaymentIntent }>(`/payment-intents/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'No encontrado');
    return res.data as PaymentIntent;
}

export async function createPaymentIntent(orderId: number, payload?: { return_url?: string; metadata?: Record<string, unknown> }): Promise<PaymentIntent> {
    const res = await apiPost<ApiResponse & { data: PaymentIntent }>('/payment-intents', { order_id: orderId, ...payload });
    if (!res.success || !res.data) throw new Error(res.message || 'Error al crear intent');
    return res.data as PaymentIntent;
}

export async function refreshPaymentIntentStatus(id: number): Promise<PaymentIntent> {
    const res = await apiPost<ApiResponse & { data: PaymentIntent }>(`/payment-intents/${id}/refresh-status`, {});
    if (!res.success || !res.data) throw new Error(res.message || 'Error');
    return res.data as PaymentIntent;
}
