import { useSyncInertiaAuth } from '@/hooks/use-sync-inertia-auth';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import type { AppLayoutProps } from '@/types';
import { useAuthOptional } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

export default ({ children, breadcrumbs, ...props }: AppLayoutProps) => {
    useSyncInertiaAuth();
    const auth = useAuthOptional();
    const loading = auth?.loading ?? false;

    if (loading) {
        return (
            <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
                <div className="flex flex-1 flex-col gap-4 p-4">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayoutTemplate>
        );
    }

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
            {children}
        </AppLayoutTemplate>
    );
};
