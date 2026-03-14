import { Head, Link } from '@inertiajs/react';
import { Blocks } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchStorefrontCategoryFloors } from '@/services/storefront-admin.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { StorefrontCategoryFloor } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Storefront', href: '/storefront/floors' },
    { title: 'Floors', href: '/storefront/floors' },
];

export default function StorefrontFloorsIndex() {
    const [result, setResult] = useState<PaginatedResponse<StorefrontCategoryFloor> | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);

        try {
            setResult(await fetchStorefrontCategoryFloors({ per_page: 20 }));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Floors storefront" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2"><Blocks className="h-5 w-5" />Floors de categorias</CardTitle>
                        <Button asChild><Link href="/storefront/floors/create">Nuevo floor</Link></Button>
                    </CardHeader>
                    <CardContent>
                        {loading && !result ? <Skeleton className="h-64 w-full" /> : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Categoria</TableHead>
                                        <TableHead>Fuente</TableHead>
                                        <TableHead>Limite</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead className="text-right">Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(result?.data ?? []).map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">{item.title_override || item.category?.name || 'Floor'}</TableCell>
                                            <TableCell>{item.product_source}</TableCell>
                                            <TableCell>{item.product_limit}</TableCell>
                                            <TableCell><Badge variant={item.is_active ? 'default' : 'secondary'}>{item.is_active ? 'Activo' : 'Inactivo'}</Badge></TableCell>
                                            <TableCell className="text-right"><Button variant="ghost" size="sm" asChild><Link href={`/storefront/floors/${item.id}/edit`}>Editar</Link></Button></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
