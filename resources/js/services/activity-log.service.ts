import { apiGet, normalizePaginated, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { ActivityLog } from '@/types/entities';

export interface ActivityLogListParams {
    page?: number;
    per_page?: number;
    module?: string;
    action?: string;
    user_id?: number;
    company_id?: number;
    date?: string;
}

export async function fetchActivityLogs(params?: ActivityLogListParams): Promise<PaginatedResponse<ActivityLog>> {
    const res = await apiGet<PaginatedResponse<ActivityLog> | ActivityLog[]>('/activity-logs', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar registro de actividad');
}
