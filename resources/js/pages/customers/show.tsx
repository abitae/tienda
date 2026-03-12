import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { UserCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchCustomer } from '@/services/customer.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

export default function CustomersShow() {
    const id = useRouteId();
    const [customer, setCustomer] = useState<Awaited<ReturnType<typeof fetchCustomer>> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchCustomer(id)
            .then(setCustomer)
            .catch(() => toastError('No se pudo cargar el cliente'))
            .finally(() => setLoading(false));
    }, [id]);

    const fullName = customer ? `${customer.first_name} ${customer.last_name}` : 'Detalle';
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Clientes', href: '/customers' },
        { title: fullName, href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle cliente" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!customer) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Cliente no encontrado" />
                <div className="p-4">
                    <p className="text-muted-foreground">Cliente no encontrado.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/customers">Volver a clientes</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={fullName} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <UserCircle className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{customer.first_name} {customer.last_name}</h1>
                            <Badge variant={customer.is_active ? 'default' : 'secondary'}>
                                {customer.is_active ? 'Activo' : 'Inactivo'}
                            </Badge>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href="/customers">Volver</Link>
                        </Button>
                        <Button asChild>
                            <Link href={`/customers/${id}/edit`}>Editar</Link>
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Datos del cliente</CardTitle>
                        <CardDescription>Documento: {customer.document_type} {customer.document_number}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Nombre</p>
                                <p className="text-sm">{customer.first_name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Apellidos</p>
                                <p className="text-sm">{customer.last_name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Tipo documento</p>
                                <p className="text-sm">{customer.document_type}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Número documento</p>
                                <p className="text-sm">{customer.document_number}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                <p className="text-sm">{customer.email ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Teléfono</p>
                                <p className="text-sm">{customer.phone ?? '—'}</p>
                            </div>
                            {customer.birth_date && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Fecha nacimiento</p>
                                    <p className="text-sm">{customer.birth_date}</p>
                                </div>
                            )}
                            {customer.gender && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Género</p>
                                    <p className="text-sm">{customer.gender}</p>
                                </div>
                            )}
                        </div>
                        {customer.notes && (
                            <>
                                <Separator />
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Notas</p>
                                    <p className="text-sm">{customer.notes}</p>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
