import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PaymentGateway } from '@/types/entities';

const GATEWAY_STYLES: Record<string, { variant: 'default' | 'secondary' | 'outline' | 'destructive'; label?: string }> = {
    culqi: { variant: 'default', label: 'Culqi' },
    izipay: { variant: 'secondary', label: 'Izipay' },
    mercadopago: { variant: 'outline', label: 'Mercado Pago' },
};

interface PaymentGatewayBadgeProps {
    gateway: Pick<PaymentGateway, 'code' | 'name'> | null | undefined;
    className?: string;
    showName?: boolean;
}

export function PaymentGatewayBadge({ gateway, className, showName = false }: PaymentGatewayBadgeProps) {
    if (!gateway) {
return <Badge variant="secondary" className={cn(className)}>—</Badge>;
}

    const style = GATEWAY_STYLES[gateway.code?.toLowerCase() ?? ''] ?? { variant: 'secondary' as const };
    const text = showName ? (gateway.name || gateway.code) : (style.label ?? gateway.name ?? gateway.code);

    return (
        <Badge variant={style.variant} className={cn(className)}>
            {text}
        </Badge>
    );
}
