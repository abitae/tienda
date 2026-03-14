import { Head } from '@inertiajs/react';
import { History } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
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
import { fetchActivityLogs } from '@/services/activity-log.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { ActivityLog } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Registro de actividad', href: '/activity-logs' }];

function formatDate(value: string | null | undefined): string {
    if (!value) {
return '—';
}

    return new Date(value).toLocaleString('es-PE');
}

export default function ActivityLogsIndex() {
    const [result, setResult] = useState<PaginatedResponse<ActivityLog> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await fetchActivityLogs({ page, per_page: 15 });
            setResult(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar registro de actividad');
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        load();
    }, [load]);

    const meta = result?.meta;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Registro de actividad" />
            <div className="p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <History className="h-5 w-5" />
                            Registro de actividad
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {error && <p className="mb-4 text-destructive">{error}</p>}
                        {loading && !result ? (
                            <Skeleton className="h-64 w-full" />
                        ) : result && Array.isArray(result.data) && result.data.length > 0 ? (
                            <>
                                <ScrollArea className="w-full">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Fecha</TableHead>
                                                <TableHead>Módulo</TableHead>
                                                <TableHead>Acción</TableHead>
                                                <TableHead>Tipo / ID</TableHead>
                                                <TableHead>Usuario</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {(result?.data ?? []).map((log) => (
                                                <TableRow key={log.id}>
                                                    <TableCell className="text-muted-foreground whitespace-nowrap">
                                                        {formatDate(log.created_at)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">{log.module}</Badge>
                                                    </TableCell>
                                                    <TableCell>{log.action}</TableCell>
                                                    <TableCell className="font-mono text-muted-foreground">
                                                        {log.record_type ?? '—'} {log.record_id != null ? `#${log.record_id}` : ''}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {log.user_id != null ? `#${log.user_id}` : '—'}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                    <ScrollBar orientation="horizontal" />
                                </ScrollArea>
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
                                        <History className="size-6" />
                                    </EmptyMedia>
                                    <EmptyTitle>No hay actividad</EmptyTitle>
                                    <EmptyDescription>
                                        Las acciones en el sistema se registrarán aquí.
                                    </EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}