import { apiGet } from '@/lib/api';
import type { ApiResponse } from '@/types/api';
import type { PaymentGateway } from '@/types/entities';

export async function fetchPaymentGateways(): Promise<PaymentGateway[]> {
    const res = await apiGet<ApiResponse<PaymentGateway[] | { data: PaymentGateway[] }>>('/payment-gateways');

    if (!res.success || res.data == null) {
throw new Error(res.message || 'Error al cargar pasarelas');
}

    const data = res.data;

    if (Array.isArray(data)) {
return data;
}

    const inner = (data as { data?: PaymentGateway[] })?.data;

    return Array.isArray(inner) ? inner : [];
}
