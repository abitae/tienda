import { Head, Link } from '@inertiajs/react';
import { Webhook } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { WebhookStatusBadge, PaymentGatewayBadge } from '@/components/payment-gateways';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchPaymentGateways } from '@/services/payment-gateway.service';
import { fetchPaymentWebhooks } from '@/services/payment-webhook.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { PaymentWebhook, PaymentGateway } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Webhooks de pago', href: '/payment-webhooks' }];

function formatDate(value: string | null | undefined): string {
    if (!value) {
return '—';
}

    return new Date(value).toLocaleString('es-PE');
}

const STATUS_OPTIONS = [
    { value: 'all', label: 'Todos' },
    { value: 'pending', label: 'Pendiente' },
    { value: 'processed', label: 'Procesado' },
    { value: 'failed', label: 'Fallido' },
];

export default function PaymentWebhooksIndex() {
    const [result, setResult] = useState<PaginatedResponse<PaymentWebhook> | null>(null);
    const [gateways, setGateways] = useState<PaymentGateway[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [filterGateway, setFilterGateway] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');

    const loadGateways = useCallback(() => {
        fetchPaymentGateways().then((list) => setGateways(Array.isArray(list) ? list : [])).catch(() => {});
    }, []);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const params: Record<string, unknown> = { page, per_page: 15 };

            if (filterGateway && filterGateway !== 'all') {
params.payment_gateway_id = Number(filterGateway);
}

            if (filterStatus && filterStatus !== 'all') {
params.status = filterStatus;
}

            const data = await fetchPaymentWebhooks(params as { page: number; per_page: number; payment_gateway_id?: number; status?: string });
            setResult(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar');
        } finally {
            setLoading(false);
        }
    }, [page, filterGateway, filterStatus]);

    useEffect(() => {
        loadGateways();
    }, [loadGateways]);

    useEffect(() => {
        load();
    }, [load]);

    const meta = result?.meta;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Webhooks de pago" />
            <div className="p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Webhook className="h-5 w-5" />
                            Webhooks recibidos
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <Select value={filterGateway} onValueChange={setFilterGateway}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Pasarela" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todas</SelectItem>
                                    {(Array.isArray(gateways) ? gateways : []).map((g) => (
                                        <SelectItem key={g.id} value={String(g.id)}>{g.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Estado" />
                                </SelectTrigger>
                                <SelectContent>
                                    {STATUS_OPTIONS.map((o) => (
                                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {error && <p className="text-destructive text-sm">{error}</p>}
                        {loading && !result ? (
                            <Skeleton className="h-64 w-full" />
                        ) : result && Array.isArray(result.data) && result.data.length > 0 ? (
                            <>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ID</TableHead>
                                            <TableHead>Pasarela</TableHead>
                                            <TableHead>Evento</TableHead>
                                            <TableHead>Referencia</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Procesado</TableHead>
                                            <TableHead>Recibido</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(result?.data ?? []).map((wh) => (
                                            <TableRow key={wh.id}>
                                                <TableCell className="font-mono text-muted-foreground">#{wh.id}</TableCell>
                                                <TableCell><PaymentGatewayBadge gateway={wh.payment_gateway} showName /></TableCell>
                                                <TableCell className="font-mono text-sm">{wh.provider_event}</TableCell>
                                                <TableCell className="max-w-[120px] truncate font-mono text-xs">{wh.provider_reference ?? '—'}</TableCell>
                                                <TableCell><WebhookStatusBadge status={wh.status} /></TableCell>
                                                <TableCell className="text-muted-foreground text-sm">{formatDate(wh.processed_at)}</TableCell>
                                                <TableCell className="text-muted-foreground text-sm">{formatDate(wh.created_at)}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/payment-webhooks/${wh.id}`}>Ver</Link></Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                {meta && meta.last_page > 1 && (
                                    <div className="mt-4 flex items-center justify-between">
                                        <p className="text-sm text-muted-foreground">Mostrando {meta.from ?? 0} a {meta.to ?? 0} de {meta.total}</p>
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Anterior</Button>
                                            <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>Siguiente</Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyMedia variant="icon"><Webhook className="size-6" /></EmptyMedia>
                                    <EmptyTitle>Sin webhooks</EmptyTitle>
                                    <EmptyDescription>Aún no se han recibido webhooks de las pasarelas.</EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
