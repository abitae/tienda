import { Head, Link } from '@inertiajs/react';
import { ClipboardList, FileDigit, Receipt, Truck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { cancelOrder, fetchOrder } from '@/services/order.service';
import { createPaymentIntent } from '@/services/payment-intent.service';
import { createShipmentGuide } from '@/services/shipment-guide.service';
import type { BreadcrumbItem } from '@/types';

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
}

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    pending_payment: 'outline',
    confirmed: 'default',
    processing: 'default',
    shipped: 'default',
    delivered: 'default',
    cancelled: 'destructive',
};

const paymentStatusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    partially_paid: 'outline',
    paid: 'default',
    refunded: 'destructive',
};

export default function OrdersShow() {
    const id = useRouteId();
    const [order, setOrder] = useState<Awaited<ReturnType<typeof fetchOrder>> | null>(null);
    const [loading, setLoading] = useState(true);
    const [creatingGuide, setCreatingGuide] = useState(false);
    const [regeneratingPayment, setRegeneratingPayment] = useState(false);
    const [cancellingOrder, setCancellingOrder] = useState(false);
    const [guideArrivalAddress, setGuideArrivalAddress] = useState('');
    const [guideTransferDate, setGuideTransferDate] = useState(() => new Date().toISOString().slice(0, 10));

    const loadOrder = useCallback(async (orderId: number) => {
        const data = await fetchOrder(orderId);
        setOrder(data);

        setGuideArrivalAddress((currentValue) => (
            currentValue || data.customer?.addresses?.[0]?.address_line_1 || data.branch?.address || ''
        ));
    }, []);

    useEffect(() => {
        if (!id) {
            return;
        }

        loadOrder(id)
            .catch(() => toastError('No se pudo cargar el pedido'))
            .finally(() => setLoading(false));
    }, [id, loadOrder]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Pedidos', href: '/orders' },
        { title: order?.order_number ?? 'Detalle', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle pedido" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!order) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Pedido no encontrado" />
                <div className="p-4">
                    <p className="text-muted-foreground">Pedido no encontrado.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/orders">Volver a pedidos</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    const items = Array.isArray(order.order_items) ? order.order_items : [];
    const documents = Array.isArray(order.electronic_documents) ? order.electronic_documents : [];
    const guides = Array.isArray(order.shipment_guides) ? order.shipment_guides : [];
    const salesNote = order.sales_note;

    async function handleCreateGuide() {
        if (!id) {
            return;
        }

        if (!guideArrivalAddress.trim()) {
            toastError('Ingresa la direccion de llegada para emitir la guia.');

            return;
        }

        setCreatingGuide(true);

        try {
            await createShipmentGuide(id, {
                arrival_address: guideArrivalAddress.trim(),
                transfer_date: guideTransferDate || undefined,
                issue_now: true,
            });

            toastSuccess('Guia de remision registrada.');
            await loadOrder(id);
        } catch {
            toastError('No se pudo registrar la guia de remision.');
        } finally {
            setCreatingGuide(false);
        }
    }

    async function handleRegeneratePayment() {
        if (!id) {
            return;
        }

        setRegeneratingPayment(true);

        try {
            await createPaymentIntent(id, { return_url: `${window.location.origin}/tienda/pedidos/${id}/pendiente-pago` });
            toastSuccess('Se genero un nuevo intento de pago.');
            await loadOrder(id);
        } catch {
            toastError('No se pudo regenerar el intento de pago.');
        } finally {
            setRegeneratingPayment(false);
        }
    }

    async function handleCancelOrder() {
        if (!id) {
            return;
        }

        setCancellingOrder(true);

        try {
            await cancelOrder(id);
            toastSuccess('Pedido cancelado.');
            await loadOrder(id);
        } catch {
            toastError('No se pudo cancelar el pedido.');
        } finally {
            setCancellingOrder(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Pedido ${order.order_number}`} />
            <div className="space-y-6 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <ClipboardList className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{order.order_number}</h1>
                            <div className="mt-1 flex gap-2">
                                <Badge variant={statusVariant[order.status] ?? 'secondary'}>{order.status}</Badge>
                                <Badge variant={paymentStatusVariant[order.payment_status] ?? 'secondary'}>{order.payment_status}</Badge>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {order.status === 'pending_payment' ? (
                            <>
                                <Button variant="outline" onClick={() => void handleRegeneratePayment()} disabled={regeneratingPayment}>
                                    {regeneratingPayment ? 'Regenerando...' : 'Regenerar pago'}
                                </Button>
                                <Button variant="destructive" onClick={() => void handleCancelOrder()} disabled={cancellingOrder}>
                                    {cancellingOrder ? 'Cancelando...' : 'Cancelar pedido'}
                                </Button>
                            </>
                        ) : null}
                        <Button asChild variant="outline">
                            <Link href="/orders">Volver a pedidos</Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Totales</CardTitle>
                            <CardDescription>Resumen del pedido.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span>{formatCurrency(order.subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Impuestos</span>
                                <span>{formatCurrency(order.tax_total)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Descuento</span>
                                <span>{formatCurrency(order.discount_total)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Envio</span>
                                <span>{formatCurrency(order.shipping_cost)}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between font-medium">
                                <span>Total</span>
                                <span>{formatCurrency(order.total)}</span>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Cliente y sucursal</CardTitle>
                            <CardDescription>Datos principales de la operacion.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            {order.customer && (
                                <p>
                                    <span className="text-muted-foreground">Cliente: </span>
                                    {order.customer.first_name} {order.customer.last_name}
                                </p>
                            )}
                            {order.branch && (
                                <p>
                                    <span className="text-muted-foreground">Sucursal: </span>
                                    {order.branch.name}
                                </p>
                            )}
                            {order.receipt_type && (
                                <p>
                                    <span className="text-muted-foreground">Comprobante solicitado: </span>
                                    {order.receipt_type}
                                </p>
                            )}
                            <p>
                                <span className="text-muted-foreground">Fecha: </span>
                                {order.ordered_at ? new Date(order.ordered_at).toLocaleString('es-PE') : '-'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Lineas del pedido</CardTitle>
                        <CardDescription>Productos y cantidades.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {items.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Producto</TableHead>
                                        <TableHead>SKU</TableHead>
                                        <TableHead className="text-right">Cantidad</TableHead>
                                        <TableHead className="text-right">P. unit.</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {items.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">{item.product_name}</TableCell>
                                            <TableCell className="text-muted-foreground">{item.product_sku}</TableCell>
                                            <TableCell className="text-right">{item.quantity}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(item.unit_price)}</TableCell>
                                            <TableCell className="text-right font-medium">{formatCurrency(item.total)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <p className="text-sm text-muted-foreground">Sin lineas.</p>
                        )}
                    </CardContent>
                </Card>

                <div className="grid gap-4 xl:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Receipt className="size-5" />
                                Nota de venta
                            </CardTitle>
                            <CardDescription>Control interno generado desde el pedido.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            {salesNote ? (
                                <>
                                    <p>
                                        <span className="text-muted-foreground">Numero: </span>
                                        {salesNote.full_number}
                                    </p>
                                    <p>
                                        <span className="text-muted-foreground">Estado: </span>
                                        {salesNote.status}
                                    </p>
                                    <Button asChild variant="outline" size="sm">
                                        <a href={`/api/v1/sales-notes/${salesNote.id}/pdf`} target="_blank" rel="noreferrer">
                                            Ver PDF
                                        </a>
                                    </Button>
                                </>
                            ) : (
                                <p className="text-muted-foreground">El pedido todavia no tiene nota de venta.</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileDigit className="size-5" />
                                Comprobantes electronicos
                            </CardTitle>
                            <CardDescription>Boletas, facturas y notas de credito emitidas.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {documents.length > 0 ? (
                                documents.map((document) => (
                                    <div key={document.id} className="rounded-lg border p-3 text-sm">
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <p className="font-medium">{document.full_number}</p>
                                                <p className="text-muted-foreground">{document.sunat_status ?? document.status}</p>
                                            </div>
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={`/electronic-documents/${document.id}`}>Ver</Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">Todavia no hay comprobantes emitidos para este pedido.</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Truck className="size-5" />
                                Guias de remision
                            </CardTitle>
                            <CardDescription>Emision opcional para despacho y traslado.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="arrival_address">Direccion de llegada</Label>
                                <Input
                                    id="arrival_address"
                                    value={guideArrivalAddress}
                                    onChange={(event) => setGuideArrivalAddress(event.target.value)}
                                    placeholder="Direccion de entrega o destino"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="transfer_date">Fecha de traslado</Label>
                                <Input
                                    id="transfer_date"
                                    type="date"
                                    value={guideTransferDate}
                                    onChange={(event) => setGuideTransferDate(event.target.value)}
                                />
                            </div>
                            <Button onClick={() => void handleCreateGuide()} disabled={creatingGuide} className="w-full">
                                {creatingGuide ? 'Registrando...' : 'Emitir guia opcional'}
                            </Button>
                            <Separator />
                            {guides.length > 0 ? (
                                <div className="space-y-2">
                                    {guides.map((guide) => (
                                        <div key={guide.id} className="rounded-lg border p-3 text-sm">
                                            <div className="flex items-center justify-between gap-2">
                                                <div>
                                                    <p className="font-medium">{guide.full_number}</p>
                                                    <p className="text-muted-foreground">{guide.sunat_status ?? guide.status}</p>
                                                </div>
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={`/shipment-guides/${guide.id}`}>Ver</Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">No hay guias registradas para este pedido.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
