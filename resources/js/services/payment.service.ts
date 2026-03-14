import { apiGet, apiPost, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Payment, Refund } from '@/types/entities';

export interface PaymentListParams {
    page?: number;
    per_page?: number;
    order_id?: number;
    status?: string;
    method?: string;
}

export async function fetchPayments(params?: PaymentListParams): Promise<PaginatedResponse<Payment>> {
    const res = await apiGet<PaginatedResponse<Payment> | Payment[]>('/payments', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar pagos');
}

export async function fetchPayment(id: number): Promise<Payment> {
    const res = await apiGet<Payment>(`/payments/${id}`);

    return requireData(res, 'Pago no encontrado');
}

export async function createRefund(paymentId: number, payload?: { amount?: number }): Promise<Refund> {
    const res = await apiPost<Refund>(`/payments/${paymentId}/refund`, payload ?? {});

    return requireData(res, 'Error al crear reembolso');
}
