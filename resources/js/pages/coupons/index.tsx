import { Head, Link } from '@inertiajs/react';
import { Ticket } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchCoupons } from '@/services/coupon.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { Coupon } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Cupones', href: '/coupons' }];

function formatDate(v: string | null | undefined): string {
    if (!v) {
return '—';
}

    return new Date(v).toLocaleDateString('es-PE');
}

export default function CouponsIndex() {
    const [result, setResult] = useState<PaginatedResponse<Coupon> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await fetchCoupons({ page, per_page: 15 });
            setResult(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar cupones');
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
            <Head title="Cupones" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Ticket className="h-5 w-5" />
                            Cupones
                        </CardTitle>
                        <Button asChild>
                            <Link href="/coupons/create">Nuevo cupón</Link>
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
                                            <TableHead>Código</TableHead>
                                            <TableHead>Tipo</TableHead>
                                            <TableHead>Valor</TableHead>
                                            <TableHead>Usos</TableHead>
                                            <TableHead>Vigencia</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {items.map((c) => (
                                            <TableRow key={c.id}>
                                                <TableCell className="font-medium">{c.code}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline">{c.type === 'percentage' ? 'Porcentaje' : 'Fijo'}</Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {c.type === 'percentage' ? `${c.value}%` : `S/ ${Number(c.value).toFixed(2)}`}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {c.used_count ?? 0} / {c.usage_limit ?? '∞'}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground text-sm">
                                                    {formatDate(c.starts_at)} – {formatDate(c.ends_at)}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={c.is_active ? 'default' : 'secondary'}>{c.is_active ? 'Activo' : 'Inactivo'}</Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/coupons/${c.id}`}>Ver</Link></Button>
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/coupons/${c.id}/edit`}>Editar</Link></Button>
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
                                    <EmptyMedia variant="icon"><Ticket className="size-6" /></EmptyMedia>
                                    <EmptyTitle>No hay cupones</EmptyTitle>
                                    <EmptyDescription>Crea el primer cupón para comenzar.</EmptyDescription>
                                </EmptyHeader>
                                <Button asChild><Link href="/coupons/create">Nuevo cupón</Link></Button>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
