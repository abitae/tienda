import { Head, Link } from '@inertiajs/react';
import { RefreshCw, Truck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchShipmentGuide, retryShipmentGuide } from '@/services/shipment-guide.service';
import type { BreadcrumbItem } from '@/types';
import type { ShipmentGuide } from '@/types/entities';

export default function ShipmentGuidesShow() {
    const id = useRouteId();
    const [guide, setGuide] = useState<ShipmentGuide | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        if (!id) {
            return;
        }

        setLoading(true);

        try {
            setGuide(await fetchShipmentGuide(id));
        } catch {
            toastError('No se pudo cargar la guia');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        void load();
    }, [load]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Guias de remision', href: '/shipment-guides' },
        { title: guide?.full_number ?? 'Detalle', href: '#' },
    ];

    if (loading && !guide) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Guia" />
                <div className="p-4">
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!guide) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Guia no encontrada" />
                <div className="p-4">Guia no encontrada.</div>
            </AppLayout>
        );
    }

    async function handleRetry() {
        await retryShipmentGuide(guide.id);
        toastSuccess('Guia reencolada');
        await load();
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={guide.full_number} />
            <div className="space-y-6 p-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <Truck className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{guide.full_number}</h1>
                            <p className="text-sm text-muted-foreground">{guide.sunat_status ?? guide.status}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => void handleRetry()}>
                            <RefreshCw className="mr-2 size-4" />
                            Reintentar
                        </Button>
                        {guide.pdf_path && (
                            <Button variant="outline" asChild>
                                <a href={`/api/v1/shipment-guides/${guide.id}/pdf`} target="_blank" rel="noreferrer">
                                    PDF
                                </a>
                            </Button>
                        )}
                        {guide.xml_signed_path && (
                            <Button variant="outline" asChild>
                                <a href={`/api/v1/shipment-guides/${guide.id}/xml`} target="_blank" rel="noreferrer">
                                    XML
                                </a>
                            </Button>
                        )}
                        {guide.cdr_zip_path && (
                            <Button variant="outline" asChild>
                                <a href={`/api/v1/shipment-guides/${guide.id}/cdr`} target="_blank" rel="noreferrer">
                                    CDR
                                </a>
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Traslado</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <p>
                                <span className="text-muted-foreground">Pedido: </span>
                                <Link href={`/orders/${guide.order_id}`} className="text-primary hover:underline">
                                    #{guide.order_id}
                                </Link>
                            </p>
                            <p>
                                <span className="text-muted-foreground">Motivo: </span>
                                {guide.transfer_reason_description}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Salida: </span>
                                {guide.departure_address}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Llegada: </span>
                                {guide.arrival_address}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Transporte</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <p>
                                <span className="text-muted-foreground">Destinatario: </span>
                                {guide.recipient_name}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Peso: </span>
                                {guide.gross_weight} {guide.weight_unit}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Transportista: </span>
                                {guide.transportist_name ?? '-'}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Placa: </span>
                                {guide.vehicle_plate ?? '-'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Items</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Descripcion</TableHead>
                                    <TableHead>Unidad</TableHead>
                                    <TableHead className="text-right">Cantidad</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {(guide.items ?? []).map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>{item.description}</TableCell>
                                        <TableCell>{item.unit_code}</TableCell>
                                        <TableCell className="text-right">{item.quantity}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
