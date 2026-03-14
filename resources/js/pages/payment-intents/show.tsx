import { Head, Link } from '@inertiajs/react';
import { Receipt } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { JsonViewerCard, PaymentGatewayBadge, PaymentIntentStatusBadge } from '@/components/payment-gateways';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchPaymentIntent, refreshPaymentIntentStatus } from '@/services/payment-intent.service';
import type { BreadcrumbItem } from '@/types';
import type { PaymentIntent } from '@/types/entities';

function formatDate(value: string | null | undefined): string {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleString('es-PE');
}

function formatCurrency(amount: string, currency: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: currency || 'PEN' }).format(Number(amount));
}

export default function PaymentIntentsShow() {
    const id = useRouteId();
    const [intent, setIntent] = useState<PaymentIntent | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const load = useCallback(() => {
        if (!id) {
            return;
        }

        setLoading(true);
        fetchPaymentIntent(id)
            .then(setIntent)
            .catch(() => toastError('No se pudo cargar el intent'))
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        if (!id) {
            return;
        }

        load();
    }, [id, load]);

    async function handleRefreshStatus() {
        if (!id) {
            return;
        }

        setRefreshing(true);

        try {
            const updated = await refreshPaymentIntentStatus(id);
            setIntent(updated);
            toastSuccess('Estado actualizado');
        } catch {
            toastError('Error al actualizar estado');
        } finally {
            setRefreshing(false);
        }
    }

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Payment intents', href: '/payment-intents' },
        { title: intent ? `#${intent.id}` : 'Detalle', href: '#' },
    ];

    if (loading && !intent) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle intent" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!intent) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="No encontrado" />
                <div className="p-4">
                    <p className="text-muted-foreground">Intent no encontrado.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/payment-intents">Volver</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Intent #${intent.id}`} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <Receipt className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">Intent #{intent.id}</h1>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                <PaymentIntentStatusBadge status={intent.status} />
                                <PaymentGatewayBadge gateway={intent.payment_gateway} />
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => void handleRefreshStatus()} disabled={refreshing}>
                            {refreshing ? 'Actualizando...' : 'Actualizar estado'}
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/payment-intents">Volver</Link>
                        </Button>
                        {intent.order_id ? (
                            <Button asChild>
                                <Link href={`/orders/${intent.order_id}`}>Ver pedido</Link>
                            </Button>
                        ) : null}
                    </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Resumen</CardTitle>
                            <CardDescription>
                                Pedido: {intent.order?.order_number ?? intent.order_id} · {formatCurrency(intent.amount, intent.currency)}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Pasarela</span>
                                <PaymentGatewayBadge gateway={intent.payment_gateway} showName />
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Monto</span>
                                <span className="font-medium">{formatCurrency(intent.amount, intent.currency)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Metodo</span>
                                <span>{intent.payment_method ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Referencia proveedor</span>
                                <span className="font-mono text-xs">{intent.provider_reference ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Provider payment ID</span>
                                <span className="font-mono text-xs">{intent.provider_payment_id ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Provider checkout ID</span>
                                <span className="font-mono text-xs">{intent.provider_checkout_id ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Evento proveedor</span>
                                <span className="font-mono text-xs">{intent.provider_event ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Estado proveedor</span>
                                <span>{intent.provider_status ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Decline code</span>
                                <span className="font-mono text-xs">{intent.decline_code ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Idempotency key</span>
                                <span className="font-mono text-xs truncate max-w-[180px]">{intent.idempotency_key ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Expira</span>
                                <span>{formatDate(intent.expires_at)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Ultimo webhook</span>
                                <span>{formatDate(intent.last_webhook_at)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Pagado</span>
                                <span>{formatDate(intent.paid_at)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Fallido</span>
                                <span>{formatDate(intent.failed_at)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Cancelado</span>
                                <span>{formatDate(intent.cancelled_at)}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Mensajes del proveedor</CardTitle>
                            <CardDescription>Mensajes utiles para soporte y conciliacion.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">Merchant message</p>
                                <p className="mt-1">{intent.merchant_message ?? '-'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">User message</p>
                                <p className="mt-1">{intent.user_message ?? '-'}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <JsonViewerCard title="Request payload" data={intent.request_payload ?? null} />
                    <JsonViewerCard title="Response payload" data={intent.response_payload ?? null} />
                </div>
            </div>
        </AppLayout>
    );
}
