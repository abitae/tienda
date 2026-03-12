import { apiGet, apiPost } from '@/lib/api';
import type { Payment, Refund } from '@/types/entities';
import type { ApiResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/api';

export interface PaymentListParams {
    page?: number;
    per_page?: number;
    order_id?: number;
    status?: string;
    method?: string;
}

export async function fetchPayments(params?: PaymentListParams): Promise<PaginatedResponse<Payment>> {
    const res = await apiGet<ApiResponse & { data: PaginatedResponse<Payment> }>('/payments', params as Record<string, unknown>);
    if (!res.success || !res.data) throw new Error(res.message || 'Error al cargar pagos');
    return res.data as PaginatedResponse<Payment>;
}

export async function fetchPayment(id: number): Promise<Payment> {
    const res = await apiGet<ApiResponse & { data: Payment }>(`/payments/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'Pago no encontrado');
    return res.data as Payment;
}

export async function createRefund(paymentId: number, payload?: { amount?: number }): Promise<Refund> {
    const res = await apiPost<ApiResponse & { data: Refund }>(`/payments/${paymentId}/refund`, payload ?? {});
    if (!res.success || !res.data) throw new Error(res.message || 'Error al crear reembolso');
    return res.data as Refund;
}
