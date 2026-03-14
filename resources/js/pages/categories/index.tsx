import { Head, Link } from '@inertiajs/react';
import { FolderTree } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchCategories } from '@/services/category.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { Category } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Categorías', href: '/categories' }];

export default function CategoriesIndex() {
    const [result, setResult] = useState<PaginatedResponse<Category> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await fetchCategories({ page, per_page: 15 });
            setResult(Array.isArray(data) ? { data, meta: { current_page: 1, last_page: 1, from: 1, to: data.length, total: data.length, path: '', per_page: 15, links: [] }, links: { first: '', last: '', prev: null, next: null } } as PaginatedResponse<Category> : data as PaginatedResponse<Category>);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar categorías');
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        load();
    }, [load]);

    const meta = result?.meta;
    const items = Array.isArray(result?.data) ? result.data : [];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Categorías" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <FolderTree className="h-5 w-5" />
                            Categorías
                        </CardTitle>
                        <Button asChild>
                            <Link href="/categories/create">Nueva categoría</Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {error && <p className="mb-4 text-destructive">{error}</p>}
                        {loading && !result ? (
                            <Skeleton className="h-64 w-full" />
                        ) : items.length > 0 ? (
                            <>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nombre</TableHead>
                                            <TableHead>Slug</TableHead>
                                            <TableHead>Padre</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {items.map((cat) => (
                                            <TableRow key={cat.id}>
                                                <TableCell className="font-medium">{cat.name}</TableCell>
                                                <TableCell className="text-muted-foreground">{cat.slug}</TableCell>
                                                <TableCell className="text-muted-foreground">{cat.parent?.name ?? '—'}</TableCell>
                                                <TableCell>
                                                    <Badge variant={cat.is_active ? 'default' : 'secondary'}>{cat.is_active ? 'Activa' : 'Inactiva'}</Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/categories/${cat.id}/edit`}>Editar</Link></Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                {meta && meta.last_page > 1 && (
                                    <div className="mt-4 flex items-center justify-between">
                                        <p className="text-sm text-muted-foreground">Mostrando {meta.from ?? 0} a {meta.to ?? 0} de {meta.total}</p>
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Anterior</Button>
                                            <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>Siguiente</Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyMedia variant="icon"><FolderTree className="size-6" /></EmptyMedia>
                                    <EmptyTitle>No hay categorías</EmptyTitle>
                                    <EmptyDescription>Crea la primera categoría para comenzar.</EmptyDescription>
                                </EmptyHeader>
                                <Button asChild><Link href="/categories/create">Nueva categoría</Link></Button>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
