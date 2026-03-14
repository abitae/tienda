import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import {
    ModuleCheckboxField,
    ModuleField,
} from '@/components/modules/module-fields';
import {
    ModuleForm,
    ModuleFormActions,
    ModuleFormSection,
    ModulePageIntro,
} from '@/components/modules/module-form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchBranch, updateBranch  } from '@/services/branch.service';
import type {BranchFormData} from '@/services/branch.service';
import { fetchCompanies } from '@/services/company.service';
import type { BreadcrumbItem } from '@/types';
import type { Company } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Sucursales', href: '/branches' },
    { title: 'Editar', href: '#' },
];

const branchSchema = z.object({
    company_id: z.number().min(1, 'Seleccione una empresa'),
    name: z.string().trim().min(1, 'Nombre requerido').max(255),
    code: z.string().trim().max(50).optional().or(z.literal('')),
    address: z.string().trim().optional().or(z.literal('')),
    phone: z.string().trim().max(50).optional().or(z.literal('')),
    email: z.string().trim().email('Email invalido').optional().or(z.literal('')),
    manager_name: z.string().trim().max(255).optional().or(z.literal('')),
    latitude: z.coerce.number().min(-90, 'Minimo -90').max(90, 'Maximo 90').nullable().optional().or(z.literal('')),
    longitude: z.coerce.number().min(-180, 'Minimo -180').max(180, 'Maximo 180').nullable().optional().or(z.literal('')),
    is_main: z.boolean().optional(),
    is_active: z.boolean().optional(),
});

type BranchFormValues = z.input<typeof branchSchema>;
type BranchSubmitValues = z.output<typeof branchSchema>;

function toNullableNumber(value: unknown): number | null {
    if (value === '' || value == null) {
return null;
}

    const parsed = Number(value);

    return Number.isFinite(parsed) ? parsed : null;
}

export default function BranchesEdit() {
    const id = useRouteId();
    const { props } = usePage<{ auth?: { user?: { company_id?: number | null } } }>();
    const authUser = props.auth?.user;
    const isSuperAdmin = authUser?.company_id == null;
    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<BranchFormValues, unknown, BranchSubmitValues>({
        resolver: zodResolver(branchSchema),
        defaultValues: {
            company_id: 0,
            name: '',
            code: '',
            address: '',
            phone: '',
            email: '',
            manager_name: '',
            latitude: null,
            longitude: null,
            is_main: false,
            is_active: true,
        },
    });

    useEffect(() => {
        if (isSuperAdmin) {
            fetchCompanies({ per_page: 500 })
                .then((response) => setCompanies(response.data ?? []))
                .catch(() => toastError('Error al cargar empresas'));
        }
    }, [isSuperAdmin]);

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchBranch(id)
            .then((branch) => {
                reset({
                    company_id: branch.company_id,
                    name: branch.name,
                    code: branch.code ?? '',
                    address: branch.address ?? '',
                    phone: branch.phone ?? '',
                    email: branch.email ?? '',
                    manager_name: branch.manager_name ?? '',
                    latitude: branch.latitude ?? null,
                    longitude: branch.longitude ?? null,
                    is_main: branch.is_main ?? false,
                    is_active: branch.is_active ?? true,
                });
            })
            .catch(() => toastError('No se pudo cargar la sucursal'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: BranchSubmitValues) {
        if (!id) {
return;
}

        try {
            const payload: Partial<BranchFormData> = {
                name: values.name,
                code: values.code || undefined,
                address: values.address || undefined,
                phone: values.phone || undefined,
                email: values.email || undefined,
                manager_name: values.manager_name || undefined,
                latitude: toNullableNumber(values.latitude),
                longitude: toNullableNumber(values.longitude),
                is_main: values.is_main ?? false,
                is_active: values.is_active ?? true,
            };
            await updateBranch(id, payload);
            toastSuccess('Sucursal actualizada correctamente.');
            router.visit(`/branches/${id}`, { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al actualizar sucursal');
        }
    }

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar sucursal" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-[540px] max-w-4xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar sucursal" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Administracion"
                    title="Editar sucursal"
                    description="Las sucursales mantienen la misma estructura de formulario en altas y ediciones."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de sucursal"
                        description="Actualiza la sede operativa y sus datos de contacto."
                    >
                        <ModuleFormSection
                            title="Relacion organizacional"
                            description="Valida que la sucursal siga perteneciendo a una empresa habilitada."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                {isSuperAdmin ? (
                                    <ModuleField label="Empresa" required error={errors.company_id?.message}>
                                        <Controller
                                            name="company_id"
                                            control={control}
                                            render={({ field }) => (
                                                <Select
                                                    value={field.value ? String(field.value) : ''}
                                                    onValueChange={(value) => field.onChange(Number(value))}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccione empresa" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {companies.map((company) => (
                                                            <SelectItem key={company.id} value={String(company.id)}>
                                                                {company.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        />
                                    </ModuleField>
                                ) : null}
                                <ModuleField label="Nombre" htmlFor="name" required error={errors.name?.message}>
                                    <Input id="name" {...register('name')} />
                                </ModuleField>
                                <ModuleField label="Codigo" htmlFor="code" error={errors.code?.message}>
                                    <Input id="code" {...register('code')} />
                                </ModuleField>
                                <ModuleField
                                    label="Responsable"
                                    htmlFor="manager_name"
                                    error={errors.manager_name?.message}
                                >
                                    <Input id="manager_name" {...register('manager_name')} />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection
                            title="Contacto y ubicacion"
                            description="Campos reutilizados por comercial, inventario y pasarelas."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Email" htmlFor="email" error={errors.email?.message}>
                                    <Input id="email" type="email" {...register('email')} />
                                </ModuleField>
                                <ModuleField label="Telefono" htmlFor="phone" error={errors.phone?.message}>
                                    <Input id="phone" {...register('phone')} />
                                </ModuleField>
                                <div className="md:col-span-2">
                                    <ModuleField label="Direccion" htmlFor="address" error={errors.address?.message}>
                                        <Input id="address" {...register('address')} />
                                    </ModuleField>
                                </div>
                                <ModuleField label="Latitud" htmlFor="latitude" error={errors.latitude?.message}>
                                    <Input id="latitude" type="number" step="0.000001" {...register('latitude')} />
                                </ModuleField>
                                <ModuleField label="Longitud" htmlFor="longitude" error={errors.longitude?.message}>
                                    <Input id="longitude" type="number" step="0.000001" {...register('longitude')} />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection title="Estado" description="Opciones operativas de la sucursal.">
                            <div className="grid gap-4 md:grid-cols-2">
                                <Controller
                                    name="is_main"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="is_main"
                                            label="Sucursal principal"
                                            description="Referencia principal cuando un flujo necesita una sede por defecto."
                                            checked={field.value ?? false}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                                <Controller
                                    name="is_active"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="is_active"
                                            label="Sucursal activa"
                                            description="La sucursal seguira visible para modulos dependientes."
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                            </div>
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref={id ? `/branches/${id}` : '/branches'}
                            submitLabel="Guardar cambios"
                            submittingLabel="Guardando cambios..."
                            isSubmitting={isSubmitting}
                        />
                    </ModuleForm>
                </form>
            </div>
        </AppLayout>
    );
}
