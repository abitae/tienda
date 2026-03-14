import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const ENV_STYLES: Record<string, 'default' | 'secondary' | 'outline'> = {
    sandbox: 'secondary',
    production: 'default',
    test: 'outline',
};

interface EnvironmentBadgeProps {
    environment: string;
    className?: string;
}

export function EnvironmentBadge({ environment, className }: EnvironmentBadgeProps) {
    const variant = ENV_STYLES[environment?.toLowerCase() ?? ''] ?? 'outline';
    const label = environment === 'sandbox' ? 'Sandbox' : environment === 'production' ? 'Producción' : environment;

    return (
        <Badge variant={variant} className={cn(className)}>
            {label}
        </Badge>
    );
}
