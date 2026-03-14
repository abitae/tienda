import { zodResolver } from '@hookform/resolvers/zod';
import { Head } from '@inertiajs/react';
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
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchCompany, updateCompany  } from '@/services/company.service';
import type {CompanyFormData} from '@/services/company.service';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Empresas', href: '/companies' },
    { title: 'Editar', href: '#' },
];

const companySchema = z.object({
    name: z.string().trim().min(1, 'Nombre requerido').max(255),
    legal_name: z.string().trim().max(255).optional().or(z.literal('')),
    tax_id: z.string().trim().max(50).optional().or(z.literal('')),
    email: z.string().trim().email('Email invalido').optional().or(z.literal('')),
    phone: z.string().trim().max(50).optional().or(z.literal('')),
    logo: z.string().trim().url('Debe ser una URL valida').optional().or(z.literal('')),
    website: z.string().trim().url('Debe ser una URL valida').optional().or(z.literal('')),
    currency: z.string().trim().length(3, 'Usa un codigo de 3 letras').optional().or(z.literal('')),
    timezone: z.string().trim().max(50).optional().or(z.literal('')),
    country: z.string().trim().max(100).optional().or(z.literal('')),
    city: z.string().trim().max(100).optional().or(z.literal('')),
    address: z.string().trim().optional().or(z.literal('')),
    is_active: z.boolean().optional(),
});

type CompanyFormValues = z.infer<typeof companySchema>;

export default function CompaniesEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<CompanyFormValues>({
        resolver: zodResolver(companySchema),
        defaultValues: {
            name: '',
            legal_name: '',
            tax_id: '',
            email: '',
            phone: '',
            logo: '',
            website: '',
            currency: 'PEN',
            timezone: 'America/Lima',
            country: '',
            city: '',
            address: '',
            is_active: true,
        },
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchCompany(id)
            .then((company) => {
                reset({
                    name: company.name,
                    legal_name: company.legal_name ?? '',
                    tax_id: company.tax_id ?? '',
                    email: company.email ?? '',
                    phone: company.phone ?? '',
                    logo: company.logo ?? '',
                    website: (company as { website?: string }).website ?? '',
                    currency: company.currency ?? 'PEN',
                    timezone: company.timezone ?? 'America/Lima',
                    country: company.country ?? '',
                    city: company.city ?? '',
                    address: company.address ?? '',
                    is_active: company.is_active ?? true,
                });
            })
            .catch(() => toastError('No se pudo cargar la empresa'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: CompanyFormValues) {
        if (!id) {
return;
}

        try {
            const payload: Partial<CompanyFormData> = {
                name: values.name,
                legal_name: values.legal_name || undefined,
                tax_id: values.tax_id || undefined,
                email: values.email || undefined,
                phone: values.phone || undefined,
                logo: values.logo || undefined,
                website: values.website || undefined,
                currency: values.currency || undefined,
                timezone: values.timezone || undefined,
                country: values.country || undefined,
                city: values.city || undefined,
                address: values.address || undefined,
                is_active: values.is_active ?? true,
            };
            await updateCompany(id, payload);
            toastSuccess('Empresa actualizada correctamente.');
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al actualizar empresa');
        }
    }

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar empresa" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-[520px] max-w-4xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar empresa" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Administracion"
                    title="Editar empresa"
                    description="Mantiene una misma estructura de formulario para altas y ediciones, con validaciones y secciones consistentes."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de empresa"
                        description="Actualiza los datos maestros que usa el resto de modulos del sistema."
                    >
                        <ModuleFormSection
                            title="Identidad"
                            description="Datos legales y comerciales de la empresa."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Nombre" htmlFor="name" required error={errors.name?.message}>
                                    <Input id="name" {...register('name')} />
                                </ModuleField>
                                <ModuleField
                                    label="Razon social"
                                    htmlFor="legal_name"
                                    error={errors.legal_name?.message}
                                >
                                    <Input id="legal_name" {...register('legal_name')} />
                                </ModuleField>
                                <ModuleField label="RUC / NIF" htmlFor="tax_id" error={errors.tax_id?.message}>
                                    <Input id="tax_id" {...register('tax_id')} />
                                </ModuleField>
                                <ModuleField label="Email" htmlFor="email" error={errors.email?.message}>
                                    <Input id="email" type="email" {...register('email')} />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection
                            title="Canales"
                            description="Branding y datos de contacto publicados."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Telefono" htmlFor="phone" error={errors.phone?.message}>
                                    <Input id="phone" {...register('phone')} />
                                </ModuleField>
                                <ModuleField label="Sitio web" htmlFor="website" error={errors.website?.message}>
                                    <Input id="website" {...register('website')} />
                                </ModuleField>
                                <div className="md:col-span-2">
                                    <ModuleField
                                        label="Logo"
                                        htmlFor="logo"
                                        error={errors.logo?.message}
                                        description="Usa una URL publica para mantener consistencia con el resto de modulos."
                                    >
                                        <Input id="logo" {...register('logo')} />
                                    </ModuleField>
                                </div>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection
                            title="Operacion"
                            description="Configuracion regional y ubicacion de referencia."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Moneda" htmlFor="currency" error={errors.currency?.message}>
                                    <Input id="currency" {...register('currency')} />
                                </ModuleField>
                                <ModuleField label="Zona horaria" htmlFor="timezone" error={errors.timezone?.message}>
                                    <Input id="timezone" {...register('timezone')} />
                                </ModuleField>
                                <ModuleField label="Pais" htmlFor="country" error={errors.country?.message}>
                                    <Input id="country" {...register('country')} />
                                </ModuleField>
                                <ModuleField label="Ciudad" htmlFor="city" error={errors.city?.message}>
                                    <Input id="city" {...register('city')} />
                                </ModuleField>
                                <div className="md:col-span-2">
                                    <ModuleField label="Direccion" htmlFor="address" error={errors.address?.message}>
                                        <Textarea id="address" {...register('address')} rows={3} className="resize-none" />
                                    </ModuleField>
                                </div>
                            </div>
                            <Controller
                                name="is_active"
                                control={control}
                                render={({ field }) => (
                                    <ModuleCheckboxField
                                        id="is_active"
                                        label="Empresa activa"
                                        description="Desactivar la empresa impacta en todos los modulos vinculados."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref={id ? `/companies/${id}` : '/companies'}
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
