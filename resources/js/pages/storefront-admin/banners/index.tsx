import { Head, Link } from '@inertiajs/react';
import { Image as ImageIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchStorefrontBanners } from '@/services/storefront-admin.service';
import { storefrontBannerSectionLabel } from '@/storefront/banner-sections';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { StorefrontBanner } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Storefront', href: '/storefront/banners' },
    { title: 'Banners', href: '/storefront/banners' },
];

export default function StorefrontBannersIndex() {
    const [result, setResult] = useState<PaginatedResponse<StorefrontBanner> | null>(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);

        try {
            setResult(await fetchStorefrontBanners({ page, per_page: 15 }));
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Banners storefront" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div className="space-y-1">
                            <CardTitle className="flex items-center gap-2"><ImageIcon className="h-5 w-5" />Banners storefront</CardTitle>
                            <p className="text-sm font-normal text-muted-foreground">Claves Megastore: hero_main, hero_secondary_*, promo_rail_1..4, promo_primary / promo_secondary.</p>
                        </div>
                        <Button asChild><Link href="/storefront/banners/create">Nuevo banner</Link></Button>
                    </CardHeader>
                    <CardContent>
                        {loading && !result ? <Skeleton className="h-64 w-full" /> : (
                            <>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Seccion</TableHead>
                                            <TableHead>Titulo</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Fechas</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(result?.data ?? []).map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="font-medium">
                                                    <div>{storefrontBannerSectionLabel(item.section_key)}</div>
                                                    <div className="text-xs font-normal text-muted-foreground">{item.section_key}</div>
                                                </TableCell>
                                                <TableCell>{item.title ?? 'Sin titulo'}</TableCell>
                                                <TableCell><Badge variant={item.is_active ? 'default' : 'secondary'}>{item.is_active ? 'Activo' : 'Inactivo'}</Badge></TableCell>
                                                <TableCell className="text-sm text-muted-foreground">{item.starts_at ?? 'Siempre'} / {item.ends_at ?? '—'}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild><Link href={`/storefront/banners/${item.id}/edit`}>Editar</Link></Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                {result?.meta && result.meta.last_page > 1 ? (
                                    <div className="mt-4 flex justify-end gap-2">
                                        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Anterior</Button>
                                        <Button variant="outline" size="sm" disabled={page >= result.meta.last_page} onClick={() => setPage((current) => current + 1)}>Siguiente</Button>
                                    </div>
                                ) : null}
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
