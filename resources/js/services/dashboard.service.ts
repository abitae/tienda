import { apiGet } from '@/lib/api';
import type { DashboardSummary } from '@/types/entities';

export interface DashboardSummaryParams {
    branch_id?: number;
    from_date?: string;
    to_date?: string;
}

export async function fetchDashboardSummary(params?: DashboardSummaryParams): Promise<DashboardSummary> {
    const res = await apiGet<DashboardSummary>('/dashboard/summary', params as Record<string, string | number | undefined>);
    if (!res.success || !res.data) {
        throw new Error(res.message || 'Failed to load dashboard');
    }
    return res.data as DashboardSummary;
}
