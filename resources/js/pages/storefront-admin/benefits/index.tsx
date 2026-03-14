import { Head, Link } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchStorefrontFeatureGroups } from '@/services/storefront-admin.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { StorefrontFeatureGroup } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Storefront', href: '/storefront/benefits' },
    { title: 'Beneficios', href: '/storefront/benefits' },
];

export default function StorefrontBenefitsIndex() {
    const [result, setResult] = useState<PaginatedResponse<StorefrontFeatureGroup> | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);

        try {
            setResult(await fetchStorefrontFeatureGroups({ per_page: 20, group_type: 'benefits' }));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Beneficios storefront" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5" />Bloques de beneficios</CardTitle>
                        <Button asChild><Link href="/storefront/benefits/create">Nuevo bloque</Link></Button>
                    </CardHeader>
                    <CardContent>
                        {loading && !result ? <Skeleton className="h-64 w-full" /> : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Seccion</TableHead>
                                        <TableHead>Titulo</TableHead>
                                        <TableHead>Items</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead className="text-right">Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(result?.data ?? []).map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>{item.section_key}</TableCell>
                                            <TableCell className="font-medium">{item.title ?? 'Sin titulo'}</TableCell>
                                            <TableCell>{item.items?.length ?? 0}</TableCell>
                                            <TableCell><Badge variant={item.is_active ? 'default' : 'secondary'}>{item.is_active ? 'Activo' : 'Inactivo'}</Badge></TableCell>
                                            <TableCell className="text-right"><Button variant="ghost" size="sm" asChild><Link href={`/storefront/benefits/${item.id}/edit`}>Editar</Link></Button></TableCell>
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
