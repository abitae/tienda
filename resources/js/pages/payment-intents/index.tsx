import { Head, Link } from '@inertiajs/react';
import { Receipt } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { PaymentIntentStatusBadge, PaymentGatewayBadge } from '@/components/payment-gateways';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchPaymentIntents } from '@/services/payment-intent.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { PaymentIntent } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Intents de pago', href: '/payment-intents' }];

function formatPrice(amount: string, currency: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: currency || 'PEN' }).format(Number(amount));
}

function formatDate(value: string | null | undefined): string {
    if (!value) {
return '—';
}

    return new Date(value).toLocaleDateString('es-PE');
}

const STATUS_OPTIONS = [
    { value: 'all', label: 'Todos' },
    { value: 'pending', label: 'Pendiente' },
    { value: 'approved', label: 'Aprobado' },
    { value: 'paid', label: 'Pagado' },
    { value: 'failed', label: 'Fallido' },
    { value: 'cancelled', label: 'Cancelado' },
    { value: 'expired', label: 'Expirado' },
];

export default function PaymentIntentsIndex() {
    const [result, setResult] = useState<PaginatedResponse<PaymentIntent> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState('all');

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const params: Record<string, unknown> = { page, per_page: 15 };

            if (filterStatus && filterStatus !== 'all') {
params.status = filterStatus;
}

            const data = await fetchPaymentIntents(params as { page: number; per_page: number; status?: string });
            setResult(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar');
        } finally {
            setLoading(false);
        }
    }, [page, filterStatus]);

    useEffect(() => {
        load();
    }, [load]);

    const meta = result?.meta;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Intents de pago" />
            <div className="p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Receipt className="h-5 w-5" />
                            Intents de pago
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger className="w-[160px]">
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
                                            <TableHead>Pedido</TableHead>
                                            <TableHead>Pasarela</TableHead>
                                            <TableHead className="text-right">Monto</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Método</TableHead>
                                            <TableHead>Referencia</TableHead>
                                            <TableHead>Fecha</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(result?.data ?? []).map((pi) => (
                                            <TableRow key={pi.id}>
                                                <TableCell className="font-mono text-muted-foreground">#{pi.id}</TableCell>
                                                <TableCell>
                                                    <Link href={`/orders/${pi.order_id}`} className="text-primary hover:underline">
                                                        {pi.order?.order_number ?? pi.order_id}
                                                    </Link>
                                                </TableCell>
                                                <TableCell><PaymentGatewayBadge gateway={pi.payment_gateway} showName /></TableCell>
                                                <TableCell className="text-right font-medium">{formatPrice(pi.amount, pi.currency)}</TableCell>
                                                <TableCell><PaymentIntentStatusBadge status={pi.status} /></TableCell>
                                                <TableCell className="text-muted-foreground text-sm">{pi.payment_method ?? '—'}</TableCell>
                                                <TableCell className="font-mono text-xs">{pi.provider_reference ?? '—'}</TableCell>
                                                <TableCell className="text-muted-foreground text-sm">{formatDate(pi.created_at)}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild>
                                                        <Link href={`/payment-intents/${pi.id}`}>Ver</Link>
                                                    </Button>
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
                                    <EmptyMedia variant="icon"><Receipt className="size-6" /></EmptyMedia>
                                    <EmptyTitle>Sin intents</EmptyTitle>
                                    <EmptyDescription>Los intents se crean al iniciar un pago con pasarela.</EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
