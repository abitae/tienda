import { zodResolver } from '@hookform/resolvers/zod';
import { Head, usePage } from '@inertiajs/react';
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
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { createBranch  } from '@/services/branch.service';
import type {BranchFormData} from '@/services/branch.service';
import { fetchCompanies } from '@/services/company.service';
import type { BreadcrumbItem } from '@/types';
import type { Company } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Sucursales', href: '/branches' },
    { title: 'Crear', href: '/branches/create' },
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

export default function BranchesCreate() {
    const { props } = usePage<{ auth?: { user?: { company_id?: number | null } } }>();
    const authUser = props.auth?.user;
    const isSuperAdmin = authUser?.company_id == null;
    const [companies, setCompanies] = useState<Company[]>([]);

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<BranchFormValues, unknown, BranchSubmitValues>({
        resolver: zodResolver(branchSchema),
        defaultValues: {
            company_id: authUser?.company_id ?? 0,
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

            return;
        }

        if (authUser?.company_id) {
            setValue('company_id', authUser.company_id);
        }
    }, [authUser?.company_id, isSuperAdmin, setValue]);

    async function onSubmit(values: BranchSubmitValues) {
        try {
            const payload: BranchFormData = {
                company_id: values.company_id,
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
            const branch = await createBranch(payload);
            toastSuccess('Sucursal creada correctamente.');
            window.location.assign(`/branches/${branch.id}`);
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al crear sucursal');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva sucursal" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Administracion"
                    title="Nueva sucursal"
                    description="Las sucursales comparten un mismo patron visual y de validacion con el resto de entidades maestras."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de sucursal"
                        description="Define la empresa propietaria, el contacto principal y la ubicacion operativa."
                    >
                        <ModuleFormSection
                            title="Relacion organizacional"
                            description="La sucursal debe pertenecer a una empresa valida."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                {isSuperAdmin ? (
                                    <ModuleField
                                        label="Empresa"
                                        required
                                        error={errors.company_id?.message}
                                    >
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
                                    <Input id="name" {...register('name')} placeholder="Sucursal Centro" />
                                </ModuleField>
                                <ModuleField label="Codigo" htmlFor="code" error={errors.code?.message}>
                                    <Input id="code" {...register('code')} placeholder="SUC-01" />
                                </ModuleField>
                                <ModuleField
                                    label="Responsable"
                                    htmlFor="manager_name"
                                    error={errors.manager_name?.message}
                                >
                                    <Input id="manager_name" {...register('manager_name')} placeholder="Juan Perez" />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection
                            title="Contacto y ubicacion"
                            description="Datos operativos usados por comercial, inventario y pagos."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Email" htmlFor="email" error={errors.email?.message}>
                                    <Input id="email" type="email" {...register('email')} placeholder="sucursal@empresa.com" />
                                </ModuleField>
                                <ModuleField label="Telefono" htmlFor="phone" error={errors.phone?.message}>
                                    <Input id="phone" {...register('phone')} placeholder="+51 999 999 999" />
                                </ModuleField>
                                <div className="md:col-span-2">
                                    <ModuleField label="Direccion" htmlFor="address" error={errors.address?.message}>
                                        <Input id="address" {...register('address')} placeholder="Av. Principal 123" />
                                    </ModuleField>
                                </div>
                                <ModuleField
                                    label="Latitud"
                                    htmlFor="latitude"
                                    error={errors.latitude?.message}
                                    description="Opcional. Rango valido entre -90 y 90."
                                >
                                    <Input id="latitude" type="number" step="0.000001" {...register('latitude')} />
                                </ModuleField>
                                <ModuleField
                                    label="Longitud"
                                    htmlFor="longitude"
                                    error={errors.longitude?.message}
                                    description="Opcional. Rango valido entre -180 y 180."
                                >
                                    <Input id="longitude" type="number" step="0.000001" {...register('longitude')} />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection
                            title="Estado"
                            description="Controles operativos visibles de forma consistente en todos los modulos."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <Controller
                                    name="is_main"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="is_main"
                                            label="Sucursal principal"
                                            description="Se usa como referencia inicial en procesos que requieren una sede por defecto."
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
                                            description="Solo las sucursales activas pueden operar en inventario, comercial y reportes."
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                            </div>
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref="/branches"
                            submitLabel="Crear sucursal"
                            submittingLabel="Guardando sucursal..."
                            isSubmitting={isSubmitting}
                        />
                    </ModuleForm>
                </form>
            </div>
        </AppLayout>
    );
}
