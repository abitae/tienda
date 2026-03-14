import { apiGet } from '@/lib/api';
import type { DashboardSummary } from '@/types/entities';

export interface DashboardSummaryParams {
    branch_id?: number | null;
    from_date?: string;
    to_date?: string;
}

export async function fetchDashboardSummary(params?: DashboardSummaryParams): Promise<DashboardSummary> {
    const sanitizedParams = {
        branch_id: params?.branch_id ?? undefined,
        from_date: params?.from_date,
        to_date: params?.to_date,
    };

    const res = await apiGet<DashboardSummary>('/dashboard/summary', sanitizedParams);

    if (!res.success || !res.data) {
        throw new Error(res.message || 'Failed to load dashboard');
    }

    return res.data as DashboardSummary;
}
