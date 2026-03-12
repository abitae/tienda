import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchAddress } from '@/services/address.service';
import type { Address } from '@/types/entities';
import { useRouteId } from '@/lib/use-route-id';
import { toastError } from '@/lib/toast';

export default function AddressesShow() {
    const id = useRouteId(1);
    const [address, setAddress] = useState<Address | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchAddress(id)
            .then(setAddress)
            .catch(() => toastError('Error al cargar dirección'))
            .finally(() => setLoading(false));
    }, [id]);

    const typeLabels: Record<string, string> = { shipping: 'Envío', billing: 'Facturación', personal: 'Personal' };

    if (loading || !address) {
        return (
            <AppLayout breadcrumbs={[{ title: 'Direcciones', href: '/addresses' }, { title: 'Detalle', href: '#' }]}>
                <Head title="Dirección" />
                <div className="p-4 max-w-xl">
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayout>
        );
    }

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Direcciones', href: '/addresses' },
        { title: `Dirección #${address.id}`, href: '#' },
    ];

    const fullAddress = [
        address.address_line_1,
        address.address_line_2,
        [address.district, address.city].filter(Boolean).join(', '),
        address.state,
        address.country,
    ].filter(Boolean).join(' · ');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Dirección #${address.id}`} />
            <div className="p-4 max-w-xl">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            Dirección #{address.id}
                        </CardTitle>
                        <div className="flex gap-2">
                            <Button asChild variant="outline" size="sm">
                                <Link href={`/addresses/${address.id}/edit`}>Editar</Link>
                            </Button>
                            <Button asChild size="sm">
                                <Link href="/addresses">Volver al listado</Link>
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <CardDescription>Tipo</CardDescription>
                            <Badge variant="secondary">{typeLabels[address.type] ?? address.type}</Badge>
                        </div>
                        <div>
                            <CardDescription>Destinatario</CardDescription>
                            <p className="font-medium">{address.recipient_name}</p>
                        </div>
                        <div>
                            <CardDescription>Teléfono</CardDescription>
                            <p>{address.phone}</p>
                        </div>
                        <div>
                            <CardDescription>Dirección completa</CardDescription>
                            <p>{fullAddress}</p>
                            {address.postal_code && <p className="text-muted-foreground mt-1">CP: {address.postal_code}</p>}
                            {address.reference && <p className="text-muted-foreground mt-1">Ref: {address.reference}</p>}
                        </div>
                        {address.is_default && (
                            <Badge variant="outline">Por defecto</Badge>
                        )}
                        {address.customer_id && (
                            <div>
                                <CardDescription>Cliente ID</CardDescription>
                                <p>{address.customer_id}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
