import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Webhook } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchPaymentWebhook } from '@/services/payment-webhook.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { PaymentGatewayBadge, WebhookStatusBadge, JsonViewerCard } from '@/components/payment-gateways';

function formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    return new Date(value).toLocaleString('es-PE');
}

export default function PaymentWebhooksShow() {
    const id = useRouteId();
    const [webhook, setWebhook] = useState<Awaited<ReturnType<typeof fetchPaymentWebhook>> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchPaymentWebhook(id)
            .then(setWebhook)
            .catch(() => toastError('No se pudo cargar'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Webhooks', href: '/payment-webhooks' },
        { title: webhook ? `#${webhook.id}` : 'Detalle', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle webhook" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </AppLayout>
        );
    }
    if (!webhook) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="No encontrado" />
                <div className="p-4">
                    <p className="text-muted-foreground">Webhook no encontrado.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/payment-webhooks">Volver</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    const headersData = webhook.headers != null ? (typeof webhook.headers === 'object' ? webhook.headers as Record<string, unknown> : {}) : null;
    const payloadData = webhook.payload != null ? (typeof webhook.payload === 'object' ? webhook.payload as Record<string, unknown> : {}) : null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Webhook #${webhook.id}`} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <Webhook className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">Webhook #{webhook.id}</h1>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                <WebhookStatusBadge status={webhook.status} />
                                <PaymentGatewayBadge gateway={webhook.payment_gateway} />
                            </div>
                        </div>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/payment-webhooks">Volver</Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Datos</CardTitle>
                        <CardDescription>{webhook.provider_event} · {webhook.provider_reference ?? '—'}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Pasarela</span>
                            <PaymentGatewayBadge gateway={webhook.payment_gateway} showName />
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Evento</span>
                            <span className="font-mono">{webhook.provider_event}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Referencia</span>
                            <span className="font-mono">{webhook.provider_reference ?? '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Procesado</span>
                            <span>{formatDate(webhook.processed_at)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Creado</span>
                            <span>{formatDate(webhook.created_at)}</span>
                        </div>
                        {webhook.error_message && (
                            <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-destructive text-sm">
                                {webhook.error_message}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-2">
                    <JsonViewerCard title="Headers" data={headersData} />
                    <JsonViewerCard title="Payload" data={payloadData} />
                </div>
            </div>
        </AppLayout>
    );
}
