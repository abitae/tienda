import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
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
import AppLayout from '@/layouts/app-layout';
import { toastSuccess, toastError } from '@/lib/toast';
import { fetchBranches } from '@/services/branch.service';
import { fetchCompanies } from '@/services/company.service';
import { createUser, getKnownRoles  } from '@/services/user.service';
import type {UserFormData} from '@/services/user.service';
import type { BreadcrumbItem } from '@/types';
import type { Company } from '@/types/entities';
import type { Branch } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Usuarios', href: '/users' },
    { title: 'Crear', href: '/users/create' },
];

const userSchema = z
    .object({
        company_id: z.number().optional(),
        branch_id: z.number().optional(),
        name: z.string().min(1, 'Nombre requerido').max(255),
        last_name: z.string().max(255).optional().or(z.literal('')),
        email: z.string().min(1, 'Email requerido').email('Email inválido'),
        phone: z.string().max(50).optional().or(z.literal('')),
        password: z.string().min(8, 'Mínimo 8 caracteres'),
        password_confirmation: z.string(),
        is_active: z.boolean().optional(),
        roles: z.array(z.string()).optional(),
    })
    .refine((data) => data.password === data.password_confirmation, {
        message: 'Las contraseñas no coinciden',
        path: ['password_confirmation'],
    });

type UserFormValues = z.infer<typeof userSchema>;

export default function UsersCreate() {
    const { props } = usePage<{ auth?: { user?: { company_id?: number | null } } }>();
    const authUser = props.auth?.user;
    const isSuperAdmin = authUser?.company_id == null;

    const [companies, setCompanies] = useState<Company[]>([]);
    const [branches, setBranches] = useState<Branch[]>([]);
    const roles = getKnownRoles();

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<UserFormValues>({
        resolver: zodResolver(userSchema),
        defaultValues: {
            company_id: authUser?.company_id ?? 0,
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

    const companyId = useWatch({ control, name: 'company_id' });

    useEffect(() => {
        if (isSuperAdmin) {
            fetchCompanies({ per_page: 500 })
                .then((res) => setCompanies(res.data ?? []))
                .catch(() => toastError('Error al cargar empresas'));
        } else if (authUser?.company_id) {
            setValue('company_id', authUser.company_id);
        }
    }, [isSuperAdmin, authUser?.company_id, setValue]);

    useEffect(() => {
        fetchBranches({ per_page: 500 })
            .then((res) => setBranches(res.data ?? []))
            .catch(() => toastError('Error al cargar sucursales'));
    }, []);

    const branchesForCompany = companyId
        ? branches.filter((b) => b.company_id === companyId)
        : branches;

    async function onSubmit(values: UserFormValues) {
        if (isSuperAdmin && (!values.company_id || values.company_id < 1)) {
            toastError('Seleccione una empresa');

            return;
        }

        try {
            const payload: UserFormData = {
                name: values.name,
                last_name: values.last_name || undefined,
                email: values.email,
                phone: values.phone || undefined,
                password: values.password,
                password_confirmation: values.password_confirmation,
                company_id: (values.company_id ?? authUser?.company_id) ?? undefined,
                branch_id: values.branch_id ?? undefined,
                is_active: values.is_active ?? true,
                roles: values.roles?.length ? values.roles : undefined,
            };
            const user = await createUser(payload);
            toastSuccess('Usuario creado correctamente.');
            router.visit(`/users/${user.id}`, { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al crear usuario');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nuevo usuario" />
            <div className="p-4 max-w-2xl">
                <h1 className="text-xl font-semibold mb-4">Nuevo usuario</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos del usuario</CardTitle>
                            <CardDescription>Nombre, email y contraseña.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isSuperAdmin && (
                                <div className="space-y-2">
                                    <Label>Empresa *</Label>
                                    <Controller
                                        name="company_id"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value ? String(field.value) : ''}
                                                onValueChange={(v) => {
                                                    field.onChange(Number(v));
                                                    setValue('branch_id', undefined);
                                                }}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Seleccione empresa" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {companies.map((c) => (
                                                        <SelectItem key={c.id} value={String(c.id)}>
                                                            {c.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                    {errors.company_id && (
                                        <p className="text-sm text-destructive">
                                            {errors.company_id.message}
                                        </p>
                                    )}
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label>Sucursal</Label>
                                <Controller
                                    name="branch_id"
                                    control={control}
                                    render={({ field }) => (
                                        <Select
                                            value={field.value ? String(field.value) : ''}
                                            onValueChange={(v) => field.onChange(Number(v))}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Seleccione sucursal (opcional)" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {branchesForCompany.map((b) => (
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
                                    <Label htmlFor="password">Contraseña *</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        {...register('password')}
                                        placeholder="Mínimo 8 caracteres"
                                        aria-invalid={!!errors.password}
                                    />
                                    {errors.password && (
                                        <p className="text-sm text-destructive">{errors.password.message}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="password_confirmation">Confirmar contraseña *</Label>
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
                                {isSubmitting ? 'Guardando...' : 'Crear usuario'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.visit('/users', { preserveScroll: true })}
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
