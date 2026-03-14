import { Head, Link } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { fetchCurrentCart } from '@/services/cart.service';
import type { BreadcrumbItem } from '@/types';
import type { Cart } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Carritos', href: '/carts' }];

function formatPrice(value: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
}

export default function CartsIndex() {
    const [cart, setCart] = useState<Cart | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadCart = async () => {
            setLoading(true);
            setError(null);

            try {
                const currentCart = await fetchCurrentCart();
                setCart(currentCart);
            } catch {
                setError('No se pudo cargar el carrito');
            } finally {
                setLoading(false);
            }
        };

        void loadCart();
    }, []);

    const itemCount = cart?.items?.length ?? 0;
    const isEmpty = itemCount === 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Carritos" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <ShoppingCart className="h-5 w-5" />
                            Carritos
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground text-sm mb-4">
                            La API solo expone el carrito actual de la sesión. No existe listado de todos los carritos.
                        </p>
                        {error && <p className="mb-4 text-destructive">{error}</p>}
                        {loading ? (
                            <Skeleton className="h-32 w-full" />
                        ) : cart ? (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Carrito actual</CardTitle>
                                    <CardDescription>
                                        ID: {cart.id}
                                        {cart.branch_id && ` · Sucursal #${cart.branch_id}`}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex flex-wrap items-center gap-4">
                                        <span className="text-sm text-muted-foreground">
                                            {itemCount} {itemCount === 1 ? 'ítem' : 'ítems'}
                                        </span>
                                        <span className="font-medium">Total: {formatPrice(cart.total)}</span>
                                    </div>
                                    {isEmpty ? (
                                        <p className="text-sm text-muted-foreground">El carrito está vacío.</p>
                                    ) : null}
                                    <Button asChild>
                                        <Link href={`/carts/${cart.id}`}>Ver carrito</Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyMedia variant="icon"><ShoppingCart className="size-6" /></EmptyMedia>
                                    <EmptyTitle>Sin carrito activo</EmptyTitle>
                                    <EmptyDescription>No se encontró un carrito actual para esta sesión.</EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
