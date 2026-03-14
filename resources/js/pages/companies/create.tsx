import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router } from '@inertiajs/react';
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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { createCompany  } from '@/services/company.service';
import type {CompanyFormData} from '@/services/company.service';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Empresas', href: '/companies' },
    { title: 'Crear', href: '/companies/create' },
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

const defaultValues: CompanyFormValues = {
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
};

export default function CompaniesCreate() {
    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<CompanyFormValues>({
        resolver: zodResolver(companySchema),
        defaultValues,
    });

    async function onSubmit(values: CompanyFormValues) {
        try {
            const payload: CompanyFormData = {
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
            const company = await createCompany(payload);
            toastSuccess('Empresa creada correctamente.');
            router.visit(`/companies/${company.id}`, { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al crear empresa');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva empresa" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Administracion"
                    title="Nueva empresa"
                    description="Registra la informacion legal, comercial y operativa de la empresa con un formulario consistente para todo el modulo."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de empresa"
                        description="Completa los datos principales, branding y configuracion operativa basica."
                    >
                        <ModuleFormSection
                            title="Identidad"
                            description="Datos legales y comerciales que identifican la empresa en el sistema."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField
                                    label="Nombre"
                                    htmlFor="name"
                                    required
                                    error={errors.name?.message}
                                >
                                    <Input id="name" {...register('name')} placeholder="Mi Tienda" />
                                </ModuleField>
                                <ModuleField
                                    label="Razon social"
                                    htmlFor="legal_name"
                                    error={errors.legal_name?.message}
                                >
                                    <Input id="legal_name" {...register('legal_name')} placeholder="Mi Tienda S.A.C." />
                                </ModuleField>
                                <ModuleField
                                    label="RUC / NIF"
                                    htmlFor="tax_id"
                                    error={errors.tax_id?.message}
                                >
                                    <Input id="tax_id" {...register('tax_id')} placeholder="20100000000" />
                                </ModuleField>
                                <ModuleField
                                    label="Email"
                                    htmlFor="email"
                                    error={errors.email?.message}
                                >
                                    <Input id="email" type="email" {...register('email')} placeholder="contacto@empresa.com" />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection
                            title="Canales"
                            description="Informacion de contacto y presencia digital."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField
                                    label="Telefono"
                                    htmlFor="phone"
                                    error={errors.phone?.message}
                                >
                                    <Input id="phone" {...register('phone')} placeholder="+51 999 999 999" />
                                </ModuleField>
                                <ModuleField
                                    label="Sitio web"
                                    htmlFor="website"
                                    error={errors.website?.message}
                                >
                                    <Input id="website" {...register('website')} placeholder="https://empresa.com" />
                                </ModuleField>
                                <div className="md:col-span-2">
                                    <ModuleField
                                        label="Logo"
                                        htmlFor="logo"
                                        error={errors.logo?.message}
                                        description="URL publica del logo institucional."
                                    >
                                        <Input id="logo" {...register('logo')} placeholder="https://cdn.empresa.com/logo.png" />
                                    </ModuleField>
                                </div>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection
                            title="Operacion"
                            description="Moneda, zona horaria y ubicacion principal."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField
                                    label="Moneda"
                                    htmlFor="currency"
                                    error={errors.currency?.message}
                                >
                                    <Input id="currency" {...register('currency')} placeholder="PEN" />
                                </ModuleField>
                                <ModuleField
                                    label="Zona horaria"
                                    htmlFor="timezone"
                                    error={errors.timezone?.message}
                                >
                                    <Input id="timezone" {...register('timezone')} placeholder="America/Lima" />
                                </ModuleField>
                                <ModuleField
                                    label="Pais"
                                    htmlFor="country"
                                    error={errors.country?.message}
                                >
                                    <Input id="country" {...register('country')} placeholder="Peru" />
                                </ModuleField>
                                <ModuleField
                                    label="Ciudad"
                                    htmlFor="city"
                                    error={errors.city?.message}
                                >
                                    <Input id="city" {...register('city')} placeholder="Lima" />
                                </ModuleField>
                                <div className="md:col-span-2">
                                    <ModuleField
                                        label="Direccion"
                                        htmlFor="address"
                                        error={errors.address?.message}
                                    >
                                        <Textarea
                                            id="address"
                                            {...register('address')}
                                            rows={3}
                                            className="resize-none"
                                            placeholder="Av. Principal 123"
                                        />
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
                                        description="La empresa estara disponible para operar desde el alta."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref="/companies"
                            submitLabel="Crear empresa"
                            submittingLabel="Guardando empresa..."
                            isSubmitting={isSubmitting}
                        />
                    </ModuleForm>
                </form>
            </div>
        </AppLayout>
    );
}
