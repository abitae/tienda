import { Head, Link } from '@inertiajs/react';
import { Truck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchShipmentGuides } from '@/services/shipment-guide.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { ShipmentGuide } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Guias de remision', href: '/shipment-guides' }];

export default function ShipmentGuidesIndex() {
    const [result, setResult] = useState<PaginatedResponse<ShipmentGuide> | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);

        try {
            setResult(await fetchShipmentGuides());
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Guias de remision" />
            <div className="p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Truck className="h-5 w-5" />
                            Guias de remision
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading && !result ? (
                            <Skeleton className="h-64 w-full" />
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Numero</TableHead>
                                        <TableHead>Pedido</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead>Destinatario</TableHead>
                                        <TableHead>Traslado</TableHead>
                                        <TableHead className="text-right">Accion</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(result?.data ?? []).map((guide) => (
                                        <TableRow key={guide.id}>
                                            <TableCell>{guide.full_number}</TableCell>
                                            <TableCell>
                                                <Link href={`/orders/${guide.order_id}`} className="text-primary hover:underline">
                                                    #{guide.order_id}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{guide.sunat_status ?? guide.status}</TableCell>
                                            <TableCell>{guide.recipient_name}</TableCell>
                                            <TableCell>{guide.transfer_reason_description}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/shipment-guides/${guide.id}`}>Ver</Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
