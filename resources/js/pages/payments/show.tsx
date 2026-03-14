import { Head, Link } from '@inertiajs/react';
import { CreditCard, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { PaymentStatusBadge, PaymentGatewayBadge, RefundCreateDialog } from '@/components/payment-gateways';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchPayment } from '@/services/payment.service';
import type { BreadcrumbItem } from '@/types';
import type { Payment } from '@/types/entities';

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
}

function formatDate(value: string | null | undefined): string {
    if (!value) {
return '—';
}

    return new Date(value).toLocaleString('es-PE');
}

export default function PaymentsShow() {
    const id = useRouteId();
    const [payment, setPayment] = useState<Payment | null>(null);
    const [loading, setLoading] = useState(true);
    const [refundOpen, setRefundOpen] = useState(false);

    const loadPayment = useCallback(() => {
        if (!id) {
return;
}

        fetchPayment(id)
            .then(setPayment)
            .catch(() => toastError('No se pudo cargar el pago'));
    }, [id]);

    useEffect(() => {
        if (!id) {
            return;
        }

        const load = async () => {
            setLoading(true);

            try {
                const currentPayment = await fetchPayment(id);
                setPayment(currentPayment);
            } catch {
                toastError('No se pudo cargar el pago');
            } finally {
                setLoading(false);
            }
        };

        void load();
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Pagos', href: '/payments' },
        { title: payment ? `Pago #${payment.id}` : 'Detalle', href: '#' },
    ];

    if (loading && !payment) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle pago" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-40 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!payment) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Pago no encontrado" />
                <div className="p-4">
                    <p className="text-muted-foreground">Pago no encontrado.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/payments">Volver a pagos</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    const canRefund = payment.status === 'approved';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Pago #${payment.id}`} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <CreditCard className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">Pago #{payment.id}</h1>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                <PaymentStatusBadge status={payment.status} />
                                <PaymentGatewayBadge gateway={payment.payment_gateway} />
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {canRefund && (
                            <Button variant="outline" onClick={() => setRefundOpen(true)}>
                                <RotateCcw className="size-4 mr-2" />
                                Reembolsar
                            </Button>
                        )}
                        <Button asChild variant="outline">
                            <Link href="/payments">Volver a pagos</Link>
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Detalle del pago</CardTitle>
                        <CardDescription>Información del registro de pago.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Pedido</p>
                                <Link href={`/orders/${payment.order_id}`} className="text-primary hover:underline">
                                    Ver pedido #{payment.order_id}
                                </Link>
                            </div>
                            {payment.payment_intent_id && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Payment intent</p>
                                    <Link href={`/payment-intents/${payment.payment_intent_id}`} className="text-primary hover:underline">
                                        Ver intent #{payment.payment_intent_id}
                                    </Link>
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Pasarela</p>
                                <PaymentGatewayBadge gateway={payment.payment_gateway} showName />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Método</p>
                                <p className="text-sm">{payment.method}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Monto</p>
                                <p className="text-lg font-semibold">{formatCurrency(payment.amount)}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Estado</p>
                                <PaymentStatusBadge status={payment.status} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Referencia</p>
                                <p className="text-sm font-mono">{payment.reference ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">ID transacción</p>
                                <p className="text-sm font-mono">{payment.transaction_id ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Fecha de pago</p>
                                <p className="text-sm">{formatDate(payment.paid_at)}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Registrado</p>
                                <p className="text-sm">{formatDate(payment.created_at)}</p>
                            </div>
                        </div>
                        {payment.notes && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Notas</p>
                                <p className="text-sm">{payment.notes}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <RefundCreateDialog
                payment={payment}
                open={refundOpen}
                onOpenChange={setRefundOpen}
                onSuccess={loadPayment}
            />
        </AppLayout>
    );
}

