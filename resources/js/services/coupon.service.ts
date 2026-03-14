import { apiDelete, apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { Coupon } from '@/types/entities';

export interface CouponListParams {
    page?: number;
    per_page?: number;
}

export async function fetchCoupons(params?: CouponListParams): Promise<PaginatedResponse<Coupon>> {
    const res = await apiGet<PaginatedResponse<Coupon> | Coupon[]>('/coupons', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar cupones');
}

export async function fetchCoupon(id: number): Promise<Coupon> {
    const res = await apiGet<Coupon>(`/coupons/${id}`);

    return requireData(res, 'Cupon no encontrado');
}

export interface CouponFormData {
    company_id?: number;
    code: string;
    type: 'fixed' | 'percentage';
    value: number;
    min_order_amount?: number | null;
    max_discount_amount?: number | null;
    usage_limit?: number | null;
    starts_at?: string | null;
    ends_at?: string | null;
    is_active?: boolean;
}

export async function createCoupon(data: CouponFormData): Promise<Coupon> {
    const res = await apiPost<Coupon>('/coupons', data);

    return requireData(res, 'Error al crear cupon');
}

export async function updateCoupon(id: number, data: Partial<CouponFormData>): Promise<Coupon> {
    const res = await apiPut<Coupon>(`/coupons/${id}`, data);

    return requireData(res, 'Error al actualizar cupon');
}

export async function deleteCoupon(id: number): Promise<void> {
    const res = await apiDelete<true>(`/coupons/${id}`);
    requireData(res, 'Error al eliminar cupon');
}
