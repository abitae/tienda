import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchCompany } from '@/services/company.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

export default function CompaniesShow() {
    const id = useRouteId();
    const [company, setCompany] = useState<Awaited<ReturnType<typeof fetchCompany>> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchCompany(id)
            .then(setCompany)
            .catch(() => toastError('No se pudo cargar la empresa'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Empresas', href: '/companies' },
        { title: company?.name ?? 'Detalle', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle empresa" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!company) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Empresa no encontrada" />
                <div className="p-4">
                    <p className="text-muted-foreground">Empresa no encontrada.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/companies">Volver a empresas</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={company.name} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <Building2 className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{company.name}</h1>
                            <Badge variant={company.is_active ? 'default' : 'secondary'}>
                                {company.is_active ? 'Activa' : 'Inactiva'}
                            </Badge>
                        </div>
                    </div>
                    <Button asChild variant="outline">
                        <Link href={`/companies/${id}/edit`}>Editar</Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Datos generales</CardTitle>
                        <CardDescription>Información de la empresa.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Razón social</p>
                                <p className="text-sm">{company.legal_name ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">RUC / NIF</p>
                                <p className="text-sm">{company.tax_id ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                <p className="text-sm">{company.email ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Teléfono</p>
                                <p className="text-sm">{company.phone ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Moneda</p>
                                <p className="text-sm">{company.currency ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Zona horaria</p>
                                <p className="text-sm">{company.timezone ?? '—'}</p>
                            </div>
                        </div>
                        <Separator />
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">País / Ciudad</p>
                            <p className="text-sm">{[company.country, company.city].filter(Boolean).join(' / ') || '—'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Dirección</p>
                            <p className="text-sm">{company.address ?? '—'}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
