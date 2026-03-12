import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchBranch } from '@/services/branch.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

export default function BranchesShow() {
    const id = useRouteId();
    const [branch, setBranch] = useState<Awaited<ReturnType<typeof fetchBranch>> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchBranch(id)
            .then(setBranch)
            .catch(() => toastError('No se pudo cargar la sucursal'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Sucursales', href: '/branches' },
        { title: branch?.name ?? 'Detalle', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle sucursal" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!branch) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Sucursal no encontrada" />
                <div className="p-4">
                    <p className="text-muted-foreground">Sucursal no encontrada.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/branches">Volver a sucursales</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={branch.name} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <MapPin className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{branch.name}</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge variant={branch.is_active ? 'default' : 'secondary'}>
                                    {branch.is_active ? 'Activa' : 'Inactiva'}
                                </Badge>
                                {branch.is_main && <Badge variant="outline">Principal</Badge>}
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href="/branches">Volver</Link>
                        </Button>
                        <Button asChild>
                            <Link href={`/branches/${id}/edit`}>Editar</Link>
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Datos de la sucursal</CardTitle>
                        <CardDescription>Código: {branch.code} · Empresa: {branch.company?.name ?? '—'}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Nombre</p>
                                <p className="text-sm">{branch.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Código</p>
                                <p className="text-sm">{branch.code}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Empresa</p>
                                <p className="text-sm">{branch.company?.name ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                <p className="text-sm">{branch.email ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Teléfono</p>
                                <p className="text-sm">{branch.phone ?? '—'}</p>
                            </div>
                        </div>
                        <Separator />
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Dirección</p>
                            <p className="text-sm">{branch.address ?? '—'}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
