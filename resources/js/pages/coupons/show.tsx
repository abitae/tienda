import { Head, Link } from '@inertiajs/react';
import { Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Cupones', href: '/coupons' }, { title: 'Detalle', href: '#' }];

export default function CouponsShow() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detalle cupón" />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <Ticket className="size-6 text-muted-foreground" />
                        </div>
                        <h1 className="text-xl font-semibold">Detalle cupón</h1>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/coupons">Volver a cupones</Link>
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Vista en desarrollo</CardTitle>
                        <CardDescription>El detalle del cupón estará disponible próximamente.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Cuando exista un servicio de cupones, aquí se mostrarán los datos del cupón.</p>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
