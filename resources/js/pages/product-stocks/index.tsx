import { Head, Link } from '@inertiajs/react';
import { Package, Warehouse } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchBranches } from '@/services/branch.service';
import { fetchProductStocks  } from '@/services/product-stock.service';
import type {ProductStockRow} from '@/services/product-stock.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { Branch } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Stock por sucursal', href: '/product-stocks' }];

export default function ProductStocksIndex() {
    const [result, setResult] = useState<PaginatedResponse<ProductStockRow> | null>(null);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [branchId, setBranchId] = useState<number | ''>('');

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const params: { page: number; per_page: number; branch_id?: number } = { page, per_page: 15 };

            if (branchId !== '') {
params.branch_id = branchId;
}

            const data = await fetchProductStocks(params);
            setResult(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar stock');
        } finally {
            setLoading(false);
        }
    }, [page, branchId]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        fetchBranches({ per_page: 500 })
            .then((r) => setBranches(r.data ?? []))
            .catch(() => {});
    }, []);

    const meta = result?.meta;
    const items = Array.isArray(result?.data) ? result.data : [];

    function isLowStock(row: ProductStockRow): boolean {
        const min = row.min_stock ?? 0;
        const stock = row.stock ?? 0;

        return min > 0 && stock <= min;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Stock por sucursal" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
                        <CardTitle className="flex items-center gap-2">
                            <Warehouse className="h-5 w-5" />
                            Stock por sucursal
                        </CardTitle>
                        <div className="flex items-center gap-2">
                            <Select
                                value={branchId === '' ? 'all' : String(branchId)}
                                onValueChange={(v) => setBranchId(v === 'all' ? '' : Number(v))}
                            >
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="Todas las sucursales" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todas las sucursales</SelectItem>
                                    {branches.map((b) => (
                                        <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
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
                                            <TableHead>Producto</TableHead>
                                            <TableHead>Sucursal</TableHead>
                                            <TableHead className="text-right">Stock</TableHead>
                                            <TableHead className="text-right">Reservado</TableHead>
                                            <TableHead className="text-right">Disponible</TableHead>
                                            <TableHead className="text-right">Mín.</TableHead>
                                            <TableHead>Estado</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {items.map((row) => (
                                            <TableRow key={row.id}>
                                                <TableCell className="font-medium">
                                                    {row.product ? (
                                                        <Link href={`/products/${row.product_id}`} className="text-primary hover:underline">
                                                            {row.product.name}
                                                        </Link>
                                                    ) : (
                                                        `#${row.product_id}`
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {row.branch?.name ?? `#${row.branch_id}`}
                                                </TableCell>
                                                <TableCell className="text-right">{row.stock ?? 0}</TableCell>
                                                <TableCell className="text-right">{row.reserved_stock ?? 0}</TableCell>
                                                <TableCell className="text-right">{row.available_quantity ?? (row.stock ?? 0) - (row.reserved_stock ?? 0)}</TableCell>
                                                <TableCell className="text-right">{row.min_stock ?? '-'}</TableCell>
                                                <TableCell>
                                                    {isLowStock(row) ? (
                                                        <Badge variant="destructive">Stock bajo</Badge>
                                                    ) : row.is_available === false ? (
                                                        <Badge variant="secondary">No disponible</Badge>
                                                    ) : (
                                                        <Badge variant="default">OK</Badge>
                                                    )}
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
                                    <EmptyTitle>No hay stock registrado</EmptyTitle>
                                    <EmptyDescription>No se encontraron registros de stock por sucursal.</EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
