import { Head } from '@inertiajs/react';
import { CreditCard } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { PaymentGatewayBadge } from '@/components/payment-gateways';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchPaymentGateways } from '@/services/payment-gateway.service';
import type { BreadcrumbItem } from '@/types';
import type { PaymentGateway } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Pasarelas de pago', href: '/payment-gateways' }];

export default function PaymentGatewaysIndex() {
    const [list, setList] = useState<PaymentGateway[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await fetchPaymentGateways();
            setList(Array.isArray(data) ? data : []);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pasarelas de pago" />
            <div className="p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            Catálogo de pasarelas
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {error && <p className="mb-4 text-destructive">{error}</p>}
                        {loading ? (
                            <Skeleton className="h-48 w-full" />
                        ) : list.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Código</TableHead>
                                        <TableHead>Nombre</TableHead>
                                        <TableHead>Descripción</TableHead>
                                        <TableHead>Estado</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {list.map((g) => (
                                        <TableRow key={g.id}>
                                            <TableCell className="font-medium">{g.code}</TableCell>
                                            <TableCell>
                                                <PaymentGatewayBadge gateway={g} showName />
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">{g.description ?? '—'}</TableCell>
                                            <TableCell>
                                                <Badge variant={g.is_active ? 'default' : 'secondary'}>{g.is_active ? 'Activa' : 'Inactiva'}</Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyMedia variant="icon"><CreditCard className="size-6" /></EmptyMedia>
                                    <EmptyTitle>Sin pasarelas</EmptyTitle>
                                    <EmptyDescription>No hay pasarelas en el catálogo.</EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
