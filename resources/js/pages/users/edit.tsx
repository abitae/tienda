import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastSuccess, toastError } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchBranches } from '@/services/branch.service';
import { fetchUser, updateUser, getKnownRoles  } from '@/services/user.service';
import type {UserFormData} from '@/services/user.service';
import type { BreadcrumbItem } from '@/types';
import type { Branch } from '@/types/entities';

const userEditSchema = z
    .object({
        branch_id: z.number().optional(),
        name: z.string().min(1, 'Nombre requerido').max(255),
        last_name: z.string().max(255).optional().or(z.literal('')),
        email: z.string().min(1, 'Email requerido').email('Email inválido'),
        phone: z.string().max(50).optional().or(z.literal('')),
        password: z.string().min(8, 'Mínimo 8 caracteres').optional().or(z.literal('')),
        password_confirmation: z.string().optional().or(z.literal('')),
        is_active: z.boolean().optional(),
        roles: z.array(z.string()).optional(),
    })
    .refine(
        (data) => {
            if (!data.password) {
return true;
}

            return data.password === data.password_confirmation;
        },
        { message: 'Las contraseñas no coinciden', path: ['password_confirmation'] }
    );

type UserEditFormValues = z.infer<typeof userEditSchema>;

export default function UsersEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [branches, setBranches] = useState<Branch[]>([]);
    const roles = getKnownRoles();

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<UserEditFormValues>({
        resolver: zodResolver(userEditSchema),
        defaultValues: {
            branch_id: undefined,
            name: '',
            last_name: '',
            email: '',
            phone: '',
            password: '',
            password_confirmation: '',
            is_active: true,
            roles: [],
        },
    });

    useEffect(() => {
        fetchBranches({ per_page: 500 })
            .then((res) => setBranches(res.data ?? []))
            .catch(() => toastError('Error al cargar sucursales'));
    }, []);

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchUser(id)
            .then((user) => {
                reset({
                    branch_id: user.branch_id ?? undefined,
                    name: user.name,
                    last_name: user.last_name ?? '',
                    email: user.email,
                    phone: user.phone ?? '',
                    password: '',
                    password_confirmation: '',
                    is_active: user.is_active ?? true,
                    roles: user.roles ?? [],
                });
            })
            .catch(() => toastError('No se pudo cargar el usuario'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: UserEditFormValues) {
        if (!id) {
return;
}

        try {
            const payload: Partial<UserFormData> = {
                name: values.name,
                last_name: values.last_name || undefined,
                email: values.email,
                phone: values.phone || undefined,
                branch_id: values.branch_id ?? undefined,
                is_active: values.is_active ?? true,
                roles: values.roles?.length ? values.roles : undefined,
            };

            if (values.password && values.password.length >= 8) {
                payload.password = values.password;
                payload.password_confirmation = values.password_confirmation;
            }

            await updateUser(id, payload);
            toastSuccess('Usuario actualizado correctamente.');
            router.visit(`/users/${id}`, { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar usuario');
        }
    }

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Usuarios', href: '/users' },
        { title: 'Editar', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar usuario" />
                <div className="p-4 max-w-2xl space-y-4">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar usuario" />
            <div className="p-4 max-w-2xl">
                <h1 className="text-xl font-semibold mb-4">Editar usuario</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos del usuario</CardTitle>
                            <CardDescription>Nombre, email y opcionalmente nueva contraseña.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Sucursal</Label>
                                <Controller
                                    name="branch_id"
                                    control={control}
                                    render={({ field }) => (
                                        <Select
                                            value={field.value ? String(field.value) : ''}
                                            onValueChange={(v) => field.onChange(v ? Number(v) : undefined)}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Seleccione sucursal (opcional)" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {branches.map((b) => (
                                                    <SelectItem key={b.id} value={String(b.id)}>
                                                        {b.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nombre *</Label>
                                    <Input
                                        id="name"
                                        {...register('name')}
                                        placeholder="Juan"
                                        aria-invalid={!!errors.name}
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-destructive">{errors.name.message}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="last_name">Apellidos</Label>
                                    <Input id="last_name" {...register('last_name')} placeholder="Pérez" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email *</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        {...register('email')}
                                        placeholder="juan@empresa.com"
                                        aria-invalid={!!errors.email}
                                    />
                                    {errors.email && (
                                        <p className="text-sm text-destructive">{errors.email.message}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Teléfono</Label>
                                    <Input id="phone" {...register('phone')} placeholder="+51 999 999 999" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="password">Nueva contraseña</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        {...register('password')}
                                        placeholder="Dejar en blanco para no cambiar"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="password_confirmation">Confirmar nueva contraseña</Label>
                                    <Input
                                        id="password_confirmation"
                                        type="password"
                                        {...register('password_confirmation')}
                                        placeholder="Repetir contraseña"
                                        aria-invalid={!!errors.password_confirmation}
                                    />
                                    {errors.password_confirmation && (
                                        <p className="text-sm text-destructive">
                                            {errors.password_confirmation.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Roles</Label>
                                <Controller
                                    name="roles"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="flex flex-wrap gap-4">
                                            {roles.map((role) => {
                                                const selected = field.value ?? [];
                                                const checked = selected.includes(role);

                                                return (
                                                    <div key={role} className="flex items-center gap-2">
                                                        <Checkbox
                                                            checked={checked}
                                                            onCheckedChange={(c) => {
                                                                if (c) {
                                                                    field.onChange([...selected, role]);
                                                                } else {
                                                                    field.onChange(selected.filter((r) => r !== role));
                                                                }
                                                            }}
                                                        />
                                                        <Label className="font-normal cursor-pointer capitalize">
                                                            {role.replace(/_/g, ' ')}
                                                        </Label>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Controller
                                    name="is_active"
                                    control={control}
                                    render={({ field }) => (
                                        <Checkbox
                                            id="is_active"
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                                <Label htmlFor="is_active" className="font-normal cursor-pointer">
                                    Usuario activo
                                </Label>
                            </div>
                        </CardContent>
                        <CardContent className="pt-0 flex gap-2">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.visit(`/users/${id}`, { preserveScroll: true })}
                            >
                                Cancelar
                            </Button>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
