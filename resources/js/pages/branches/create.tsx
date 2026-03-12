import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { createBranch, type BranchFormData } from '@/services/branch.service';
import { fetchCompanies } from '@/services/company.service';
import type { Company } from '@/types/entities';
import { toastSuccess, toastError } from '@/lib/toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Sucursales', href: '/branches' },
    { title: 'Crear', href: '/branches/create' },
];

const branchSchema = z.object({
    company_id: z.number().min(1, 'Seleccione una empresa'),
    name: z.string().min(1, 'Nombre requerido').max(255),
    code: z.string().max(50).optional().or(z.literal('')),
    address: z.string().optional().or(z.literal('')),
    phone: z.string().max(50).optional().or(z.literal('')),
    email: z.string().email('Email inválido').optional().or(z.literal('')),
    manager_name: z.string().max(255).optional().or(z.literal('')),
    is_main: z.boolean().optional(),
    is_active: z.boolean().optional(),
});

type BranchFormValues = z.infer<typeof branchSchema>;

export default function BranchesCreate() {
    const { props } = usePage<{ auth?: { user?: { company_id?: number | null } } }>();
    const authUser = props.auth?.user;
    const [companies, setCompanies] = useState<Company[]>([]);
    const isSuperAdmin = authUser?.company_id == null;

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<BranchFormValues>({
        resolver: zodResolver(branchSchema),
        defaultValues: {
            company_id: authUser?.company_id ?? 0,
            name: '',
            code: '',
            address: '',
            phone: '',
            email: '',
            manager_name: '',
            is_main: false,
            is_active: true,
        },
    });

    useEffect(() => {
        if (isSuperAdmin) {
            fetchCompanies({ per_page: 500 })
                .then((res) => setCompanies(res.data ?? []))
                .catch(() => toastError('Error al cargar empresas'));
        } else if (authUser?.company_id) {
            setValue('company_id', authUser.company_id);
        }
    }, [isSuperAdmin, authUser?.company_id, setValue]);

    async function onSubmit(values: BranchFormValues) {
        try {
            const payload: BranchFormData = {
                company_id: values.company_id,
                name: values.name,
                code: values.code || undefined,
                address: values.address || undefined,
                phone: values.phone || undefined,
                email: values.email || undefined,
                manager_name: values.manager_name || undefined,
                is_main: values.is_main ?? false,
                is_active: values.is_active ?? true,
            };
            const branch = await createBranch(payload);
            toastSuccess('Sucursal creada correctamente.');
            router.visit(`/branches/${branch.id}`, { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al crear sucursal');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva sucursal" />
            <div className="p-4 max-w-2xl">
                <h1 className="text-xl font-semibold mb-4">Nueva sucursal</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos de la sucursal</CardTitle>
                            <CardDescription>Información básica y contacto.</CardDescription>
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
                                                onValueChange={(v) => field.onChange(Number(v))}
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
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nombre *</Label>
                                    <Input
                                        id="name"
                                        {...register('name')}
                                        placeholder="Ej. Sucursal Centro"
                                        aria-invalid={!!errors.name}
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-destructive">{errors.name.message}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="code">Código</Label>
                                    <Input id="code" {...register('code')} placeholder="SUC-01" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="address">Dirección</Label>
                                <Input id="address" {...register('address')} placeholder="Av. Principal 123" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Teléfono</Label>
                                    <Input id="phone" {...register('phone')} placeholder="+51 999 999 999" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        {...register('email')}
                                        placeholder="sucursal@empresa.com"
                                        aria-invalid={!!errors.email}
                                    />
                                    {errors.email && (
                                        <p className="text-sm text-destructive">{errors.email.message}</p>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="manager_name">Nombre del responsable</Label>
                                <Input id="manager_name" {...register('manager_name')} placeholder="Juan Pérez" />
                            </div>
                            <div className="flex flex-wrap gap-6">
                                <div className="flex items-center gap-2">
                                    <Controller
                                        name="is_main"
                                        control={control}
                                        render={({ field }) => (
                                            <Checkbox
                                                id="is_main"
                                                checked={field.value ?? false}
                                                onCheckedChange={field.onChange}
                                            />
                                        )}
                                    />
                                    <Label htmlFor="is_main" className="font-normal cursor-pointer">
                                        Sucursal principal
                                    </Label>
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
                                        Activa
                                    </Label>
                                </div>
                            </div>
                        </CardContent>
                        <CardContent className="pt-0 flex gap-2">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Guardando...' : 'Crear sucursal'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.visit('/branches', { preserveScroll: true })}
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
