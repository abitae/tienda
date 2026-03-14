import { apiGet, apiPost, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { PaymentIntent } from '@/types/entities';

export interface PaymentIntentListParams {
    page?: number;
    per_page?: number;
    order_id?: number;
    status?: string;
}

export async function fetchPaymentIntents(params?: PaymentIntentListParams): Promise<PaginatedResponse<PaymentIntent>> {
    const res = await apiGet<PaginatedResponse<PaymentIntent> | PaymentIntent[]>('/payment-intents', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar intents');
}

export async function fetchPaymentIntent(id: number): Promise<PaymentIntent> {
    const res = await apiGet<PaymentIntent>(`/payment-intents/${id}`);

    return requireData(res, 'No encontrado');
}

export async function createPaymentIntent(orderId: number, payload?: { return_url?: string; metadata?: Record<string, unknown> }): Promise<PaymentIntent> {
    const res = await apiPost<PaymentIntent>('/payment-intents', { order_id: orderId, ...payload });

    return requireData(res, 'Error al crear intent');
}

export async function refreshPaymentIntentStatus(id: number): Promise<PaymentIntent> {
    const res = await apiPost<PaymentIntent>(`/payment-intents/${id}/refresh-status`, {});

    return requireData(res, 'Error');
}
