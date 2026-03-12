import { apiGet } from '@/lib/api';
import type { PaymentWebhook } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';
import type { ApiResponse } from '@/types/api';

export interface PaymentWebhookListParams {
    page?: number;
    per_page?: number;
    payment_gateway_id?: number;
    status?: string;
    provider_event?: string;
}

export async function fetchPaymentWebhooks(params?: PaymentWebhookListParams): Promise<PaginatedResponse<PaymentWebhook>> {
    const res = await apiGet<ApiResponse & { data: PaginatedResponse<PaymentWebhook> }>('/payment-webhooks', params as Record<string, unknown>);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al cargar webhooks');
    return res.data as PaginatedResponse<PaymentWebhook>;
}

export async function fetchPaymentWebhook(id: number): Promise<PaymentWebhook> {
    const res = await apiGet<ApiResponse & { data: PaymentWebhook }>(`/payment-webhooks/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'No encontrado');
    return res.data as PaymentWebhook;
}
