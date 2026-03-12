import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { fetchOrder } from '@/services/order.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
}

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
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

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchOrder(id)
            .then(setOrder)
            .catch(() => toastError('No se pudo cargar el pedido'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Pedidos', href: '/orders' },
        { title: order?.order_number ?? 'Detalle', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle pedido" />
                <div className="p-4 space-y-4">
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Pedido ${order.order_number}`} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <ClipboardList className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{order.order_number}</h1>
                            <div className="flex gap-2 mt-1">
                                <Badge variant={statusVariant[order.status] ?? 'secondary'}>{order.status}</Badge>
                                <Badge variant={paymentStatusVariant[order.payment_status] ?? 'secondary'}>{order.payment_status}</Badge>
                            </div>
                        </div>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/orders">Volver a pedidos</Link>
                    </Button>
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
                                <span className="text-muted-foreground">Envío</span>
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
                            <CardTitle>Cliente / Sucursal</CardTitle>
                            <CardDescription>Datos de la operación.</CardDescription>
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
                            <p>
                                <span className="text-muted-foreground">Fecha: </span>
                                {order.ordered_at ? new Date(order.ordered_at).toLocaleString('es-PE') : '—'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Líneas del pedido</CardTitle>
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
                            <p className="text-sm text-muted-foreground">Sin líneas.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
