import { Head, Link } from '@inertiajs/react';
import { Palette } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchBrand } from '@/services/brand.service';
import type { BreadcrumbItem } from '@/types';
import type { Brand } from '@/types/entities';

export default function BrandsShow() {
    const id = useRouteId();
    const [brand, setBrand] = useState<Brand | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchBrand(id)
            .then(setBrand)
            .catch(() => toastError('No se pudo cargar la marca'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Marcas', href: '/brands' },
        { title: brand?.name ?? 'Detalle', href: '#' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={brand?.name ?? 'Marca'} />
            <div className="p-4">
                {loading || !brand ? (
                    <Skeleton className="h-80 w-full" />
                ) : (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Palette className="h-5 w-5" />
                                {brand.name}
                            </CardTitle>
                            <div className="flex gap-2">
                                <Button variant="outline" asChild><Link href="/brands">Volver</Link></Button>
                                <Button asChild><Link href={`/brands/${brand.id}/edit`}>Editar</Link></Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant={brand.is_active ? 'default' : 'secondary'}>{brand.is_active ? 'Activa' : 'Inactiva'}</Badge>
                                {brand.is_featured ? <Badge variant="outline">Destacada en home</Badge> : null}
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Slug</p>
                                    <p>{brand.slug}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Orden</p>
                                    <p>{brand.sort_order ?? 0}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Logo</p>
                                    <p className="break-all text-sm">{brand.logo ?? '—'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Portada</p>
                                    <p className="break-all text-sm">{brand.cover_image ?? '—'}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Descripcion</p>
                                <p className="mt-1 whitespace-pre-wrap text-sm">{brand.description ?? 'Sin descripcion.'}</p>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
