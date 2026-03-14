import { Head, Link } from '@inertiajs/react';
import { Package } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchProducts } from '@/services/product.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { Product } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Productos', href: '/products' }];

function formatPrice(value: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
}

export default function ProductsIndex() {
    const [result, setResult] = useState<PaginatedResponse<Product> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await fetchProducts({ page, per_page: 15 });
            setResult(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar productos');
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
            <Head title="Productos" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5" />
                            Productos
                        </CardTitle>
                        <Button asChild>
                            <Link href="/products/create">Nuevo producto</Link>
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
                                            <TableHead>SKU</TableHead>
                                            <TableHead>Precio</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {items.map((product) => (
                                            <TableRow key={product.id}>
                                                <TableCell className="font-medium">{product.name}</TableCell>
                                                <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                                                <TableCell>{formatPrice(product.price)}</TableCell>
                                                <TableCell>
                                                    <Badge variant={product.is_active ? 'default' : 'secondary'}>{product.status}</Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/products/${product.id}`}>Ver</Link></Button>
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/products/${product.id}/edit`}>Editar</Link></Button>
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
                                    <EmptyMedia variant="icon"><Package className="size-6" /></EmptyMedia>
                                    <EmptyTitle>No hay productos</EmptyTitle>
                                    <EmptyDescription>Crea el primer producto para comenzar.</EmptyDescription>
                                </EmptyHeader>
                                <Button asChild><Link href="/products/create">Nuevo producto</Link></Button>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
