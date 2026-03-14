import { Head, Link } from '@inertiajs/react';
import { ArrowLeftRight } from 'lucide-react';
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
import { fetchProducts } from '@/services/product.service';
import { fetchStockMovements  } from '@/services/stock-movement.service';
import type {StockMovementRow} from '@/services/stock-movement.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { Branch, Product } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Movimientos de stock', href: '/stock-movements' }];

const typeLabels: Record<string, string> = {
    in: 'Entrada',
    out: 'Salida',
    sale: 'Venta',
    return: 'Devolución',
    adjustment: 'Ajuste',
};

function formatDate(iso?: string | null): string {
    if (!iso) {
return '-';
}

    try {
        return new Date(iso).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
    } catch {
        return iso;
    }
}

export default function StockMovementsIndex() {
    const [result, setResult] = useState<PaginatedResponse<StockMovementRow> | null>(null);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [branchId, setBranchId] = useState<number | ''>('');
    const [productId, setProductId] = useState<number | ''>('');

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const params: { page: number; per_page: number; branch_id?: number; product_id?: number } = { page, per_page: 15 };

            if (branchId !== '') {
params.branch_id = branchId;
}

            if (productId !== '') {
params.product_id = productId;
}

            const data = await fetchStockMovements(params);
            setResult(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar movimientos');
        } finally {
            setLoading(false);
        }
    }, [page, branchId, productId]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        fetchBranches({ per_page: 500 }).then((r) => setBranches(r.data ?? [])).catch(() => {});
        fetchProducts({ per_page: 500 }).then((r) => setProducts(r.data ?? [])).catch(() => {});
    }, []);

    const meta = result?.meta;
    const items = Array.isArray(result?.data) ? result.data : [];

    function quantityVariant(q: number): 'default' | 'secondary' | 'destructive' {
        if (q > 0) {
return 'default';
}

        if (q < 0) {
return 'destructive';
}

        return 'secondary';
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Movimientos de stock" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
                        <CardTitle className="flex items-center gap-2">
                            <ArrowLeftRight className="h-5 w-5" />
                            Movimientos de stock
                        </CardTitle>
                        <div className="flex items-center gap-2 flex-wrap">
                            <Select
                                value={branchId === '' ? 'all' : String(branchId)}
                                onValueChange={(v) => setBranchId(v === 'all' ? '' : Number(v))}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Sucursal" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todas</SelectItem>
                                    {branches.map((b) => (
                                        <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select
                                value={productId === '' ? 'all' : String(productId)}
                                onValueChange={(v) => setProductId(v === 'all' ? '' : Number(v))}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Producto" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todos</SelectItem>
                                    {products.map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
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
                                            <TableHead>Fecha</TableHead>
                                            <TableHead>Tipo</TableHead>
                                            <TableHead>Producto</TableHead>
                                            <TableHead className="text-right">Cantidad</TableHead>
                                            <TableHead className="text-right">Stock anterior</TableHead>
                                            <TableHead className="text-right">Stock nuevo</TableHead>
                                            <TableHead>Notas</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {items.map((row) => (
                                            <TableRow key={row.id}>
                                                <TableCell className="text-muted-foreground whitespace-nowrap">
                                                    {formatDate(row.created_at)}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="secondary">{typeLabels[row.type] ?? row.type}</Badge>
                                                </TableCell>
                                                <TableCell className="font-medium">
                                                    {row.product ? (
                                                        <Link href={`/products/${row.product_id}`} className="text-primary hover:underline">
                                                            {row.product.name}
                                                        </Link>
                                                    ) : (
                                                        `#${row.product_id}`
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Badge variant={quantityVariant(row.quantity)}>
                                                        {row.quantity > 0 ? '+' : ''}{row.quantity}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">{row.previous_stock ?? '-'}</TableCell>
                                                <TableCell className="text-right">{row.new_stock ?? '-'}</TableCell>
                                                <TableCell className="text-muted-foreground max-w-[200px] truncate">{row.notes ?? '-'}</TableCell>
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
                                    <EmptyMedia variant="icon"><ArrowLeftRight className="size-6" /></EmptyMedia>
                                    <EmptyTitle>No hay movimientos</EmptyTitle>
                                    <EmptyDescription>No se encontraron movimientos de stock.</EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
