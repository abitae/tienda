import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchCompanyPaymentGateway } from '@/services/company-payment-gateway.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import {
    PaymentGatewayBadge,
    EnvironmentBadge,
    DefaultGatewayIndicator,
} from '@/components/payment-gateways';

function formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    return new Date(value).toLocaleString('es-PE');
}

export default function CompanyPaymentGatewaysShow() {
    const id = useRouteId();
    const [cpg, setCpg] = useState<Awaited<ReturnType<typeof fetchCompanyPaymentGateway>> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchCompanyPaymentGateway(id)
            .then(setCpg)
            .catch(() => toastError('No se pudo cargar la configuración'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Config. pasarelas', href: '/company-payment-gateways' },
        { title: cpg ? (cpg.payment_gateway?.name ?? `Config #${cpg.id}`) : 'Detalle', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle configuración" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!cpg) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="No encontrado" />
                <div className="p-4">
                    <p className="text-muted-foreground">Configuración no encontrada.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/company-payment-gateways">Volver</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    const hasWebhook = Boolean(cpg.webhook_url?.trim());
    const hasCredentials = Boolean(cpg.public_key);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={cpg.payment_gateway?.name ?? `Config #${cpg.id}`} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <CreditCard className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{cpg.payment_gateway?.name ?? `Configuración #${cpg.id}`}</h1>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                <PaymentGatewayBadge gateway={cpg.payment_gateway} />
                                <EnvironmentBadge environment={cpg.environment} />
                                <DefaultGatewayIndicator isDefault={cpg.is_default} />
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={`/company-payment-gateways/${cpg.id}/edit`}>Editar</Link>
                        </Button>
                        <Button asChild>
                            <Link href="/company-payment-gateways">Volver al listado</Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Estado y uso</CardTitle>
                            <CardDescription>Habilitación y uso por defecto.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Estado</span>
                                <span>{cpg.is_enabled ? 'Habilitada' : 'Deshabilitada'}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Por defecto</span>
                                <DefaultGatewayIndicator isDefault={cpg.is_default} />
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Credenciales</span>
                                <span>{hasCredentials ? 'Configuradas' : 'No configuradas'}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Webhook</span>
                                <span>{hasWebhook ? 'Configurado' : 'No configurado'}</span>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Webhook</CardTitle>
                            <CardDescription>URL de notificaciones.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="font-mono text-sm break-all text-muted-foreground">
                                {cpg.webhook_url || '—'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Fechas</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                        <span>Creado: {formatDate(cpg.created_at)}</span>
                        <span>Actualizado: {formatDate(cpg.updated_at)}</span>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
