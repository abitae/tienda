import { Head, Link } from '@inertiajs/react';
import { CreditCard } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DefaultGatewayIndicator, EnvironmentBadge, PaymentGatewayBadge } from '@/components/payment-gateways';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchCompanyPaymentGateway } from '@/services/company-payment-gateway.service';
import type { BreadcrumbItem } from '@/types';

function formatDate(value: string | null | undefined): string {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleString('es-PE');
}

export default function CompanyPaymentGatewaysShow() {
    const id = useRouteId();
    const [config, setConfig] = useState<Awaited<ReturnType<typeof fetchCompanyPaymentGateway>> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchCompanyPaymentGateway(id)
            .then(setConfig)
            .catch(() => toastError('No se pudo cargar la configuracion'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Config. pasarelas', href: '/company-payment-gateways' },
        { title: config ? (config.payment_gateway?.name ?? `Config #${config.id}`) : 'Detalle', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle configuracion" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!config) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="No encontrado" />
                <div className="p-4">
                    <p className="text-muted-foreground">Configuracion no encontrada.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/company-payment-gateways">Volver</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    const credentialsStatus = config.credentials_status ?? {};
    const paymentMethods = config.provider_settings?.payment_methods ?? [];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={config.payment_gateway?.name ?? `Config #${config.id}`} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <CreditCard className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{config.payment_gateway?.name ?? `Configuracion #${config.id}`}</h1>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                <PaymentGatewayBadge gateway={config.payment_gateway} />
                                <EnvironmentBadge environment={config.environment} />
                                <DefaultGatewayIndicator isDefault={config.is_default} />
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={`/company-payment-gateways/${config.id}/edit`}>Editar</Link>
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
                            <CardDescription>Disponibilidad real de esta configuracion dentro de la empresa.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Estado</span>
                                <span>{config.is_enabled ? 'Habilitada' : 'Deshabilitada'}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Por defecto</span>
                                <DefaultGatewayIndicator isDefault={config.is_default} />
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Credenciales</span>
                                <span>{config.configured_credentials_count ?? 0} configuradas</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Webhook</span>
                                <span>{config.webhook_url ? 'Configurado' : 'Pendiente'}</span>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Webhook</CardTitle>
                            <CardDescription>URL configurada para notificaciones del proveedor.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="font-mono text-sm break-all text-muted-foreground">{config.webhook_url || '-'}</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Credenciales visibles</CardTitle>
                            <CardDescription>El detalle muestra estado real sin exponer secretos privados completos.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Public key</span>
                                <span>{credentialsStatus.public_key ? (config.public_key || 'Configurada') : 'Pendiente'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Secret key</span>
                                <span>{credentialsStatus.secret_key ? 'Configurada' : 'Pendiente'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Access token</span>
                                <span>{credentialsStatus.access_token ? 'Configurado' : 'Pendiente'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">API key</span>
                                <span>{credentialsStatus.api_key ? 'Configurada' : 'Pendiente'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Merchant code</span>
                                <span>{credentialsStatus.merchant_code ? (config.merchant_code || 'Configurado') : 'Pendiente'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Hash key</span>
                                <span>{credentialsStatus.hash_key ? 'Configurada' : 'Pendiente'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Webhook secret</span>
                                <span>{credentialsStatus.webhook_secret ? 'Configurado' : 'Pendiente'}</span>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Ajustes del proveedor</CardTitle>
                            <CardDescription>Resumen funcional alineado con la configuracion operativa.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Proveedor</span>
                                <span>{config.payment_gateway?.name ?? config.payment_gateway_code ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Modalidad</span>
                                <span>{config.provider_settings?.integration_mode ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Moneda</span>
                                <span>{config.provider_settings?.currency ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Comercio</span>
                                <span>{config.provider_settings?.commerce_name ?? '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Metodos</span>
                                <span>{paymentMethods.length > 0 ? paymentMethods.join(', ') : '-'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Cuotas</span>
                                <span>{config.provider_settings?.installments_enabled ? `Si, max ${config.provider_settings.installments_max ?? 0}` : 'No'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">RSA ID</span>
                                <span>{config.provider_settings?.rsa_id ?? '-'}</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Fechas</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                        <span>Creado: {formatDate(config.created_at)}</span>
                        <span>Actualizado: {formatDate(config.updated_at)}</span>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
