import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    approved: 'default',
    paid: 'default',
    failed: 'destructive',
    rejected: 'destructive',
    cancelled: 'outline',
    expired: 'outline',
};

interface PaymentIntentStatusBadgeProps {
    status: string;
    className?: string;
}

export function PaymentIntentStatusBadge({ status, className }: PaymentIntentStatusBadgeProps) {
    const variant = STATUS_VARIANT[status?.toLowerCase() ?? ''] ?? 'secondary';
    const label = status ? String(status).charAt(0).toUpperCase() + String(status).slice(1).toLowerCase() : '—';

    return <Badge variant={variant} className={cn(className)}>{label}</Badge>;
}
