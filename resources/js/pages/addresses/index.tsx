import { Head, Link } from '@inertiajs/react';
import { MapPin } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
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
import { fetchAddresses } from '@/services/address.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { Address } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Direcciones', href: '/addresses' }];

function formatAddress(addr: Address): string {
    const parts = [
        addr.address_line_1,
        addr.address_line_2,
        [addr.district, addr.city].filter(Boolean).join(', '),
        addr.state,
        addr.country,
    ].filter(Boolean);

    return parts.join(' · ');
}

export default function AddressesIndex() {
    const [result, setResult] = useState<PaginatedResponse<Address> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await fetchAddresses({ page, per_page: 15 });
            setResult(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar direcciones');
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
            <Head title="Direcciones" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            Direcciones
                        </CardTitle>
                        <Button asChild>
                            <Link href="/addresses/create">Nueva dirección</Link>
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
                                            <TableHead>Tipo</TableHead>
                                            <TableHead>Destinatario</TableHead>
                                            <TableHead>Teléfono</TableHead>
                                            <TableHead>Dirección</TableHead>
                                            <TableHead>Por defecto</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {items.map((addr) => (
                                            <TableRow key={addr.id}>
                                                <TableCell>
                                                    <Badge variant="outline">{addr.type}</Badge>
                                                </TableCell>
                                                <TableCell className="font-medium">{addr.recipient_name}</TableCell>
                                                <TableCell className="text-muted-foreground">{addr.phone}</TableCell>
                                                <TableCell className="max-w-xs truncate text-muted-foreground" title={formatAddress(addr)}>
                                                    {formatAddress(addr)}
                                                </TableCell>
                                                <TableCell>
                                                    {addr.is_default ? (
                                                        <Badge variant="secondary">Sí</Badge>
                                                    ) : (
                                                        <span className="text-muted-foreground">—</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/addresses/${addr.id}`}>Ver</Link></Button>
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/addresses/${addr.id}/edit`}>Editar</Link></Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                {meta && meta.last_page > 1 && (
                                    <div className="mt-4 flex items-center justify-between">
                                        <p className="text-sm text-muted-foreground">
                                            Mostrando {meta.from ?? 0} a {meta.to ?? 0} de {meta.total}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                                                Anterior
                                            </Button>
                                            <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>
                                                Siguiente
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyMedia variant="icon">
                                        <MapPin className="size-6" />
                                    </EmptyMedia>
                                    <EmptyTitle>No hay direcciones</EmptyTitle>
                                    <EmptyDescription>
                                        Crea una dirección o asóciala a un cliente.
                                    </EmptyDescription>
                                </EmptyHeader>
                                <Button asChild><Link href="/addresses/create">Nueva dirección</Link></Button>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}