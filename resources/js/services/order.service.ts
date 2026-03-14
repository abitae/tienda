import { apiGet, apiPost, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Order } from '@/types/entities';

export interface OrderListParams {
    page?: number;
    per_page?: number;
    status?: string;
    payment_status?: string;
    branch_id?: number;
    customer_id?: number;
    from_date?: string;
    to_date?: string;
}

export async function fetchOrders(params?: OrderListParams): Promise<PaginatedResponse<Order>> {
    const res = await apiGet<PaginatedResponse<Order> | Order[]>('/orders', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar pedidos');
}

export async function fetchOrder(id: number): Promise<Order> {
    const res = await apiGet<Order>(`/orders/${id}`);

    return requireData(res, 'Pedido no encontrado');
}

export async function cancelOrder(id: number): Promise<Order> {
    const res = await apiPost<Order>(`/orders/${id}/cancel`, {});

    return requireData(res, 'No se pudo cancelar el pedido');
}
