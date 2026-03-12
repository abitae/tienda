import { apiGet } from '@/lib/api';
import type { Order } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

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

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export async function fetchOrders(params?: OrderListParams): Promise<PaginatedResponse<Order>> {
    const res = await apiGet<PaginatedResponse<Order>>('/orders', params as Record<string, unknown>);
    if (!res.success) throw new Error(res.message || 'Error al cargar pedidos');
    const raw = res.data as PaginatedResponse<Order> | undefined;
    const data = Array.isArray(raw?.data) ? raw.data : [];
    return { data, meta: raw?.meta ?? defaultMeta, links: raw?.links ?? defaultLinks };
}

export async function fetchOrder(id: number): Promise<Order> {
    const res = await apiGet<Order>(`/orders/${id}`);
    if (!res.success || !res.data) throw new Error(res.message || 'Pedido no encontrado');
    return res.data as Order;
}
