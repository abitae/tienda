import { Head, Link } from '@inertiajs/react';
import { MapPin, MoreHorizontal, Pencil, Check, Power, PowerOff } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { PaymentGatewayBadge, DefaultGatewayIndicator } from '@/components/payment-gateways';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { toastSuccess, toastError } from '@/lib/toast';
import { fetchBranchPaymentGateways, setDefaultBranchPaymentGateway, toggleEnabledBranchPaymentGateway } from '@/services/branch-payment-gateway.service';
import { fetchBranches } from '@/services/branch.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { BranchPaymentGateway, Branch } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Config. pasarelas por sucursal', href: '/branch-payment-gateways' }];

function formatDate(value: string | null | undefined): string {
    if (!value) {
return '—';
}

    return new Date(value).toLocaleDateString('es-PE');
}

export default function BranchPaymentGatewaysIndex() {
    const [result, setResult] = useState<PaginatedResponse<BranchPaymentGateway> | null>(null);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [filterBranchId, setFilterBranchId] = useState<string>('all');
    const [actioningId, setActioningId] = useState<number | null>(null);
    const [confirmDefaultId, setConfirmDefaultId] = useState<number | null>(null);

    const loadBranches = useCallback(() => {
        fetchBranches({ per_page: 500 }).then((r) => setBranches(Array.isArray(r?.data) ? r.data : [])).catch(() => {});
    }, []);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const params: Record<string, unknown> = { page, per_page: 15 };

            if (filterBranchId && filterBranchId !== 'all') {
params.branch_id = Number(filterBranchId);
}

            const data = await fetchBranchPaymentGateways(params as { page: number; per_page: number; branch_id?: number });
            setResult(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar');
        } finally {
            setLoading(false);
        }
    }, [page, filterBranchId]);

    useEffect(() => {
        loadBranches();
    }, [loadBranches]);

    useEffect(() => {
        load();
    }, [load]);

    const handleSetDefault = async (id: number) => {
        setConfirmDefaultId(null);
        setActioningId(id);

        try {
            await setDefaultBranchPaymentGateway(id);
            toastSuccess('Configuración marcada como predeterminada');
            load();
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error');
        } finally {
            setActioningId(null);
        }
    };

    const handleToggle = async (bpg: BranchPaymentGateway) => {
        setActioningId(bpg.id);

        try {
            await toggleEnabledBranchPaymentGateway(bpg.id);
            toastSuccess(bpg.is_enabled ? 'Configuración deshabilitada' : 'Configuración habilitada');
            load();
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error');
        } finally {
            setActioningId(null);
        }
    };

    const branchList = Array.isArray(branches) ? branches : [];
    const branchNameMap = Object.fromEntries(branchList.map((b) => [b.id, b.name]));

    const meta = result?.meta;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Config. pasarelas por sucursal" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            Configuración por sucursal
                        </CardTitle>
                        <Button asChild>
                            <Link href="/branch-payment-gateways/create">Nueva configuración</Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <Select value={filterBranchId} onValueChange={setFilterBranchId}>
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="Sucursal" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todas</SelectItem>
                                    {branchList.map((b) => (
                                        <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {error && <p className="text-destructive text-sm">{error}</p>}
                        {loading && !result ? (
                            <Skeleton className="h-64 w-full" />
                        ) : result && Array.isArray(result.data) && result.data.length > 0 ? (
                            <>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Pasarela</TableHead>
                                            <TableHead>Sucursal</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Por defecto</TableHead>
                                            <TableHead>Actualizado</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(result?.data ?? []).map((bpg) => (
                                            <TableRow key={bpg.id}>
                                                <TableCell className="font-medium">
                                                    <PaymentGatewayBadge gateway={bpg.payment_gateway} showName />
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {branchNameMap[bpg.branch_id] ?? `#${bpg.branch_id}`}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={bpg.is_enabled ? 'default' : 'secondary'}>
                                                        {bpg.is_enabled ? 'Habilitada' : 'Deshabilitada'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell><DefaultGatewayIndicator isDefault={bpg.is_default} /></TableCell>
                                                <TableCell className="text-muted-foreground text-sm">{formatDate(bpg.updated_at)}</TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button variant="ghost" size="sm" asChild>
                                                            <Link href={`/branch-payment-gateways/${bpg.id}/edit`}>
                                                                <Pencil className="size-4" />
                                                            </Link>
                                                        </Button>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="size-8" disabled={actioningId === bpg.id}>
                                                                    <MoreHorizontal className="size-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                {!bpg.is_default && (
                                                                    <DropdownMenuItem onClick={() => setConfirmDefaultId(bpg.id)}>
                                                                        <Check className="size-4 mr-2" />
                                                                        Marcar como predeterminada
                                                                    </DropdownMenuItem>
                                                                )}
                                                                <DropdownMenuItem onClick={() => handleToggle(bpg)}>
                                                                    {bpg.is_enabled ? <PowerOff className="size-4 mr-2" /> : <Power className="size-4 mr-2" />}
                                                                    {bpg.is_enabled ? 'Desactivar' : 'Activar'}
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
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
                                    <EmptyMedia variant="icon"><MapPin className="size-6" /></EmptyMedia>
                                    <EmptyTitle>Sin configuración por sucursal</EmptyTitle>
                                    <EmptyDescription>Configura pasarelas por sucursal desde la configuración de empresa.</EmptyDescription>
                                </EmptyHeader>
                                <Button asChild><Link href="/branch-payment-gateways/create">Nueva configuración</Link></Button>
                            </Empty>
                        )}
                    </CardContent>
                </Card>
            </div>
            <AlertDialog open={confirmDefaultId !== null} onOpenChange={(open) => !open && setConfirmDefaultId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Marcar como predeterminada</AlertDialogTitle>
                        <AlertDialogDescription>
                            La configuración actualmente predeterminada en esta sucursal dejará de serlo. ¿Continuar?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => confirmDefaultId !== null && handleSetDefault(confirmDefaultId)}
                        >
                            Confirmar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
