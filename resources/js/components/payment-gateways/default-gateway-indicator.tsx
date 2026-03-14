import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DefaultGatewayIndicatorProps {
    isDefault: boolean;
    className?: string;
    label?: string;
}

export function DefaultGatewayIndicator({ isDefault, className, label = 'Por defecto' }: DefaultGatewayIndicatorProps) {
    if (!isDefault) {
return <span className={cn('text-muted-foreground', className)}>—</span>;
}

    return (
        <span className={cn('inline-flex items-center gap-1 text-sm text-primary', className)}>
            <Check className="size-4" />
            {label}
        </span>
    );
}
