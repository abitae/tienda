import { apiGet } from '@/lib/api';
import type { ApiResponse } from '@/types/api';
import type { Cart } from '@/types/entities';

export interface CurrentCartParams {
    branch_id?: number;
}

/** Obtiene el carrito actual del usuario (la API no expone listado de carritos, solo el actual). */
export async function fetchCurrentCart(params?: CurrentCartParams): Promise<Cart | null> {
    const res = await apiGet<Cart>('/carts/current', params as Record<string, number | undefined>);

    if (!(res as ApiResponse<Cart>).success || !(res as ApiResponse<Cart>).data) {
return null;
}

    return (res as ApiResponse<Cart>).data ?? null;
}
