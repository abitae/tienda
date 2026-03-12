import { apiGet } from '@/lib/api';
import type { ActivityLog } from '@/types/entities';
import type { PaginatedResponse } from '@/types/api';

export interface ActivityLogListParams {
    page?: number;
    per_page?: number;
    module?: string;
    action?: string;
    user_id?: number;
    company_id?: number;
    date?: string;
}

const defaultMeta = { current_page: 1, from: null, last_page: 1, path: '', per_page: 15, to: null, total: 0, links: [] as { url: string | null; label: string; active: boolean }[] };
const defaultLinks = { first: '', last: '', prev: null as string | null, next: null as string | null };

export async function fetchActivityLogs(params?: ActivityLogListParams): Promise<PaginatedResponse<ActivityLog>> {
    const res = await apiGet<PaginatedResponse<ActivityLog>>('/activity-logs', params as Record<string, unknown>);
    if (!res.success) throw new Error(res.message || 'Error al cargar registro de actividad');
    const raw = res.data as PaginatedResponse<ActivityLog> | undefined;
    const data = Array.isArray(raw?.data) ? raw.data : [];
    return { data, meta: raw?.meta ?? defaultMeta, links: raw?.links ?? defaultLinks };
}
