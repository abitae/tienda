import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { Coupon } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export interface CouponListParams {
    page?: number;
    per_page?: number;
}

export async function fetchCoupons(params?: CouponListParams): Promise<PaginatedResponse<Coupon>> {
    const res = await apiGet<PaginatedResponse<Coupon> | { success?: boolean; message?: string; data?: unknown }>('/coupons', params as Record<string, number | undefined>);
    if (!(res as { success?: boolean }).success) throw new Error((res as { message?: string }).message || 'Error al cargar cupones');
    const raw = (res as { data?: PaginatedResponse<Coupon> | Coupon[] }).data;
    const data: Coupon[] = Array.isArray(raw?.data) ? (raw as PaginatedResponse<Coupon>).data : (Array.isArray(raw) ? (raw as Coupon[]) : []);
    const meta = raw && typeof raw === 'object' && 'meta' in raw ? (raw as PaginatedResponse<Coupon>).meta : defaultMeta;
    const links = raw && typeof raw === 'object' && 'links' in raw ? (raw as PaginatedResponse<Coupon>).links : defaultLinks;
    return { data, meta, links };
}

export async function fetchCoupon(id: number): Promise<Coupon> {
    const res = await apiGet<Coupon>(`/coupons/${id}`);
    if (!res.success || !res.data) throw new Error((res as { message?: string }).message || 'Cupón no encontrado');
    return res.data as Coupon;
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
    if (!res.success || !res.data) throw new Error((res as { message?: string }).message || 'Error al crear cupón');
    return res.data as Coupon;
}

export async function updateCoupon(id: number, data: Partial<CouponFormData>): Promise<Coupon> {
    const res = await apiPut<Coupon>(`/coupons/${id}`, data);
    if (!res.success || !res.data) throw new Error((res as { message?: string }).message || 'Error al actualizar cupón');
    return res.data as Coupon;
}

export async function deleteCoupon(id: number): Promise<void> {
    const res = await apiDelete(`/coupons/${id}`);
    if (!res.success) throw new Error((res as { message?: string }).message || 'Error al eliminar cupón');
}
