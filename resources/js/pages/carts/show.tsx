import { Head, Link } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Carritos', href: '/carts' }, { title: 'Detalle', href: '#' }];

export default function CartsShow() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detalle carrito" />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <ShoppingCart className="size-6 text-muted-foreground" />
                        </div>
                        <h1 className="text-xl font-semibold">Detalle carrito</h1>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/carts">Volver a carritos</Link>
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Vista en desarrollo</CardTitle>
                        <CardDescription>El detalle del carrito estará disponible próximamente.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Cuando exista un servicio de carritos, aquí se mostrarán los ítems y totales del carrito.</p>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
