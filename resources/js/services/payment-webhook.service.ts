import { apiGet, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { PaymentWebhook } from '@/types/entities';

export interface PaymentWebhookListParams {
    page?: number;
    per_page?: number;
    payment_gateway_id?: number;
    status?: string;
    provider_event?: string;
}

export async function fetchPaymentWebhooks(params?: PaymentWebhookListParams): Promise<PaginatedResponse<PaymentWebhook>> {
    const res = await apiGet<PaginatedResponse<PaymentWebhook> | PaymentWebhook[]>('/payment-webhooks', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar webhooks');
}

export async function fetchPaymentWebhook(id: number): Promise<PaymentWebhook> {
    const res = await apiGet<PaymentWebhook>(`/payment-webhooks/${id}`);

    return requireData(res, 'No encontrado');
}
