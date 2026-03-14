import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    processed: 'default',
    failed: 'destructive',
    ignored: 'outline',
};

interface WebhookStatusBadgeProps {
    status: string;
    className?: string;
}

export function WebhookStatusBadge({ status, className }: WebhookStatusBadgeProps) {
    const variant = STATUS_VARIANT[status?.toLowerCase() ?? ''] ?? 'secondary';
    const label = status ? String(status).charAt(0).toUpperCase() + String(status).slice(1).toLowerCase() : '—';

    return <Badge variant={variant} className={cn(className)}>{label}</Badge>;
}
