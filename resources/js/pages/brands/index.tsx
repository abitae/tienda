import { Head, Link } from '@inertiajs/react';
import { Palette } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchBrands } from '@/services/brand.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { Brand } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Marcas', href: '/brands' }];

export default function BrandsIndex() {
    const [result, setResult] = useState<PaginatedResponse<Brand> | null>(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            setResult(await fetchBrands({ page, per_page: 15 }));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar marcas');
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        load();
    }, [load]);

    const items = result?.data ?? [];
    const meta = result?.meta;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Marcas" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Palette className="h-5 w-5" />
                            Marcas
                        </CardTitle>
                        <Button asChild>
                            <Link href="/brands/create">Nueva marca</Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {error ? <p className="mb-4 text-destructive">{error}</p> : null}
                        {loading && !result ? (
                            <Skeleton className="h-64 w-full" />
                        ) : items.length > 0 ? (
                            <>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Marca</TableHead>
                                            <TableHead>Slug</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Destacada</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {items.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="font-medium">{item.name}</TableCell>
                                                <TableCell className="text-muted-foreground">{item.slug}</TableCell>
                                                <TableCell>
                                                    <Badge variant={item.is_active ? 'default' : 'secondary'}>
                                                        {item.is_active ? 'Activa' : 'Inactiva'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {item.is_featured ? <Badge variant="outline">Home</Badge> : '—'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/brands/${item.id}`}>Ver</Link></Button>
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/brands/${item.id}/edit`}>Editar</Link></Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                {meta && meta.last_page > 1 ? (
                                    <div className="mt-4 flex items-center justify-between">
                                        <p className="text-sm text-muted-foreground">
                                            Mostrando {meta.from ?? 0} a {meta.to ?? 0} de {meta.total}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Anterior</Button>
                                            <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((current) => current + 1)}>Siguiente</Button>
                                        </div>
                                    </div>
                                ) : null}
                            </>
                        ) : (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyMedia variant="icon"><Palette className="size-6" /></EmptyMedia>
                                    <EmptyTitle>Sin marcas</EmptyTitle>
                                    <EmptyDescription>Crea marcas para enriquecer el catalogo y el storefront.</EmptyDescription>
                                </EmptyHeader>
                                <Button asChild><Link href="/brands/create">Nueva marca</Link></Button>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
