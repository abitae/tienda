import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchUser } from '@/services/user.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

export default function UsersShow() {
    const id = useRouteId();
    const [user, setUser] = useState<Awaited<ReturnType<typeof fetchUser>> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchUser(id)
            .then(setUser)
            .catch(() => toastError('No se pudo cargar el usuario'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Usuarios', href: '/users' },
        { title: user ? `${user.name} ${user.last_name}` : 'Detalle', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle usuario" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!user) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Usuario no encontrado" />
                <div className="p-4">
                    <p className="text-muted-foreground">Usuario no encontrado.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/users">Volver a usuarios</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${user.name} ${user.last_name}`} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <User className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{user.name} {user.last_name}</h1>
                            <Badge variant={user.is_active ? 'default' : 'secondary'}>
                                {user.is_active ? 'Activo' : 'Inactivo'}
                            </Badge>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href="/users">Volver</Link>
                        </Button>
                        <Button asChild>
                            <Link href={`/users/${id}/edit`}>Editar</Link>
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Datos del usuario</CardTitle>
                        <CardDescription>Información de la cuenta.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Nombre</p>
                                <p className="text-sm">{user.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Apellidos</p>
                                <p className="text-sm">{user.last_name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                <p className="text-sm">{user.email}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Teléfono</p>
                                <p className="text-sm">{user.phone ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Empresa</p>
                                <p className="text-sm">{user.company?.name ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Sucursal</p>
                                <p className="text-sm">{user.branch?.name ?? '—'}</p>
                            </div>
                            {user.roles && user.roles.length > 0 && (
                                <div className="sm:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground">Roles</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {user.roles.map((r) => (
                                            <Badge key={r} variant="outline">{r}</Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
