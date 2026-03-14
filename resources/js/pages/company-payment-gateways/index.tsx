import { Head, Link } from '@inertiajs/react';
import { Check, CreditCard, Eye, MoreHorizontal, Pencil, Power, PowerOff } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DefaultGatewayIndicator, EnvironmentBadge, PaymentGatewayBadge } from '@/components/payment-gateways';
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import {
    fetchCompanyPaymentGateways,
    setDefaultCompanyPaymentGateway,
    toggleEnabledCompanyPaymentGateway,
} from '@/services/company-payment-gateway.service';
import { fetchPaymentGateways } from '@/services/payment-gateway.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { CompanyPaymentGateway, PaymentGateway } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Config. pasarelas (empresa)', href: '/company-payment-gateways' }];

function formatDate(value: string | null | undefined): string {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleDateString('es-PE');
}

function getProviderSummary(config: CompanyPaymentGateway): string {
    const methods = config.provider_settings?.payment_methods ?? config.extra_config?.payment_methods ?? [];
    const methodsLabel = methods.length > 0 ? methods.join(', ') : 'sin metodos';

    return `${config.configured_credentials_count ?? 0} credenciales, ${methodsLabel}`;
}

export default function CompanyPaymentGatewaysIndex() {
    const [result, setResult] = useState<PaginatedResponse<CompanyPaymentGateway> | null>(null);
    const [gateways, setGateways] = useState<PaymentGateway[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [filterGateway, setFilterGateway] = useState<string>('all');
    const [filterEnv, setFilterEnv] = useState<string>('all');
    const [filterEnabled, setFilterEnabled] = useState<string>('all');
    const [filterDefault, setFilterDefault] = useState<string>('all');
    const [actioningId, setActioningId] = useState<number | null>(null);
    const [confirmDefaultId, setConfirmDefaultId] = useState<number | null>(null);

    const loadGateways = useCallback(() => {
        fetchPaymentGateways()
            .then((list) => setGateways(Array.isArray(list) ? list : []))
            .catch(() => {});
    }, []);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const params: Record<string, unknown> = { page, per_page: 15 };

            if (filterGateway !== 'all') {
                params.payment_gateway_id = Number(filterGateway);
            }

            if (filterEnv !== 'all') {
                params.environment = filterEnv;
            }

            if (filterEnabled === '1') {
                params.is_enabled = true;
            } else if (filterEnabled === '0') {
                params.is_enabled = false;
            }

            if (filterDefault === '1') {
                params.is_default = true;
            } else if (filterDefault === '0') {
                params.is_default = false;
            }

            const data = await fetchCompanyPaymentGateways(params as {
                page: number;
                per_page: number;
                payment_gateway_id?: number;
                environment?: string;
                is_enabled?: boolean;
                is_default?: boolean;
            });

            setResult(data);
        } catch (exception) {
            setError(exception instanceof Error ? exception.message : 'Error al cargar');
        } finally {
            setLoading(false);
        }
    }, [filterDefault, filterEnabled, filterEnv, filterGateway, page]);

    useEffect(() => {
        loadGateways();
    }, [loadGateways]);

    useEffect(() => {
        load();
    }, [load]);

    async function handleSetDefault(id: number) {
        setConfirmDefaultId(null);
        setActioningId(id);

        try {
            await setDefaultCompanyPaymentGateway(id);
            toastSuccess('Configuracion marcada como predeterminada');
            await load();
        } catch (exception) {
            toastError(exception instanceof Error ? exception.message : 'Error');
        } finally {
            setActioningId(null);
        }
    }

    async function handleToggle(config: CompanyPaymentGateway) {
        setActioningId(config.id);

        try {
            await toggleEnabledCompanyPaymentGateway(config.id);
            toastSuccess(config.is_enabled ? 'Configuracion deshabilitada' : 'Configuracion habilitada');
            await load();
        } catch (exception) {
            toastError(exception instanceof Error ? exception.message : 'Error');
        } finally {
            setActioningId(null);
        }
    }

    const meta = result?.meta;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Config. pasarelas por empresa" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            Configuracion por empresa
                        </CardTitle>
                        <Button asChild>
                            <Link href="/company-payment-gateways/create">Nueva configuracion</Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <Select value={filterGateway} onValueChange={setFilterGateway}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Pasarela" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todas</SelectItem>
                                    {gateways.map((gateway) => (
                                        <SelectItem key={gateway.id} value={String(gateway.id)}>
                                            {gateway.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={filterEnv} onValueChange={setFilterEnv}>
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Entorno" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todos</SelectItem>
                                    <SelectItem value="sandbox">Sandbox</SelectItem>
                                    <SelectItem value="production">Produccion</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={filterEnabled} onValueChange={setFilterEnabled}>
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Estado" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todos</SelectItem>
                                    <SelectItem value="1">Habilitada</SelectItem>
                                    <SelectItem value="0">Deshabilitada</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={filterDefault} onValueChange={setFilterDefault}>
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Por defecto" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todos</SelectItem>
                                    <SelectItem value="1">Si</SelectItem>
                                    <SelectItem value="0">No</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {error ? <p className="text-destructive text-sm">{error}</p> : null}
                        {loading && !result ? (
                            <Skeleton className="h-64 w-full" />
                        ) : result && Array.isArray(result.data) && result.data.length > 0 ? (
                            <>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Pasarela</TableHead>
                                            <TableHead>Entorno</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Por defecto</TableHead>
                                            <TableHead>Configuracion</TableHead>
                                            <TableHead>Actualizado</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(result.data ?? []).map((config) => (
                                            <TableRow key={config.id}>
                                                <TableCell className="font-medium">
                                                    <PaymentGatewayBadge gateway={config.payment_gateway} showName />
                                                </TableCell>
                                                <TableCell>
                                                    <EnvironmentBadge environment={config.environment} />
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={config.is_enabled ? 'default' : 'secondary'}>
                                                        {config.is_enabled ? 'Habilitada' : 'Deshabilitada'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <DefaultGatewayIndicator isDefault={config.is_default} />
                                                </TableCell>
                                                <TableCell className="text-muted-foreground text-sm">
                                                    <div>{getProviderSummary(config)}</div>
                                                    <div className="text-xs">
                                                        Webhook: {config.webhook_url ? 'configurado' : 'pendiente'}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground text-sm">
                                                    {formatDate(config.updated_at)}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button variant="ghost" size="sm" asChild>
                                                            <Link href={`/company-payment-gateways/${config.id}`}>
                                                                <Eye className="size-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button variant="ghost" size="sm" asChild>
                                                            <Link href={`/company-payment-gateways/${config.id}/edit`}>
                                                                <Pencil className="size-4" />
                                                            </Link>
                                                        </Button>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="size-8" disabled={actioningId === config.id}>
                                                                    <MoreHorizontal className="size-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                {!config.is_default ? (
                                                                    <DropdownMenuItem onClick={() => setConfirmDefaultId(config.id)}>
                                                                        <Check className="size-4 mr-2" />
                                                                        Marcar como predeterminada
                                                                    </DropdownMenuItem>
                                                                ) : null}
                                                                <DropdownMenuItem onClick={() => handleToggle(config)}>
                                                                    {config.is_enabled ? <PowerOff className="size-4 mr-2" /> : <Power className="size-4 mr-2" />}
                                                                    {config.is_enabled ? 'Desactivar' : 'Activar'}
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                {meta && meta.last_page > 1 ? (
                                    <div className="mt-4 flex items-center justify-between">
                                        <p className="text-sm text-muted-foreground">
                                            Mostrando {meta.from ?? 0} a {meta.to ?? 0} de {meta.total}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}>
                                                Anterior
                                            </Button>
                                            <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((currentPage) => currentPage + 1)}>
                                                Siguiente
                                            </Button>
                                        </div>
                                    </div>
                                ) : null}
                            </>
                        ) : (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyMedia variant="icon">
                                        <CreditCard className="size-6" />
                                    </EmptyMedia>
                                    <EmptyTitle>Sin configuracion</EmptyTitle>
                                    <EmptyDescription>Configura una pasarela consistente para tu empresa.</EmptyDescription>
                                </EmptyHeader>
                                <Button asChild>
                                    <Link href="/company-payment-gateways/create">Nueva configuracion</Link>
                                </Button>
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
                            La configuracion actualmente predeterminada dejara de serlo. Continuar?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => confirmDefaultId !== null && handleSetDefault(confirmDefaultId)}>
                            Confirmar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
