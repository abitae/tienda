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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { fetchCompanies } from '@/services/company.service';
import { createCustomer  } from '@/services/customer.service';
import type {CustomerFormData} from '@/services/customer.service';
import type { BreadcrumbItem } from '@/types';
import type { Company } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Clientes', href: '/customers' },
    { title: 'Crear', href: '/customers/create' },
];

const documentTypes = ['dni', 'ruc', 'ce', 'passport'] as const;
const genderOptions = ['female', 'male', 'non_binary', 'prefer_not_to_say'] as const;

const schema = z.object({
    company_id: z.number().min(0).optional(),
    first_name: z.string().trim().min(1, 'Nombre requerido').max(255),
    last_name: z.string().trim().min(1, 'Apellido requerido').max(255),
    document_type: z.enum(documentTypes),
    document_number: z.string().trim().min(1, 'Documento requerido').max(50),
    email: z.string().trim().email('Email invalido').optional().or(z.literal('')),
    phone: z.string().trim().max(50).optional().or(z.literal('')),
    birth_date: z.string().optional().or(z.literal('')),
    gender: z.enum(genderOptions).optional().nullable().or(z.literal('')),
    notes: z.string().trim().optional().or(z.literal('')),
    is_active: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function CustomersCreate() {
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
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            company_id: authUser?.company_id ?? 0,
            first_name: '',
            last_name: '',
            document_type: 'dni',
            document_number: '',
            email: '',
            phone: '',
            birth_date: '',
            gender: '',
            notes: '',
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

    async function onSubmit(values: FormValues) {
        try {
            const payload: CustomerFormData = {
                company_id: isSuperAdmin && values.company_id ? values.company_id : undefined,
                first_name: values.first_name,
                last_name: values.last_name,
                document_type: values.document_type,
                document_number: values.document_number,
                email: values.email || undefined,
                phone: values.phone || undefined,
                birth_date: values.birth_date || undefined,
                gender: values.gender || undefined,
                notes: values.notes || undefined,
                is_active: values.is_active ?? true,
            };
            const customer = await createCustomer(payload);
            toastSuccess('Cliente creado correctamente.');
            router.visit(`/customers/${customer.id}`, { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al crear cliente');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nuevo cliente" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Comercial"
                    title="Nuevo cliente"
                    description="El modulo comercial ahora usa un patron uniforme de alta y edicion, con informacion de contacto y perfil completa."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de cliente"
                        description="Completa identidad, documento, perfil y observaciones comerciales."
                    >
                        <ModuleFormSection title="Identidad" description="Datos base para identificar al cliente.">
                            <div className="grid gap-4 md:grid-cols-2">
                                {isSuperAdmin ? (
                                    <ModuleField label="Empresa" required error={errors.company_id?.message}>
                                        <Controller
                                            name="company_id"
                                            control={control}
                                            render={({ field }) => (
                                                <Select
                                                    value={field.value ? String(field.value) : ''}
                                                    onValueChange={(value) => field.onChange(value ? Number(value) : 0)}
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
                                <ModuleField label="Nombre" htmlFor="first_name" required error={errors.first_name?.message}>
                                    <Input id="first_name" {...register('first_name')} placeholder="Juan" />
                                </ModuleField>
                                <ModuleField label="Apellido" htmlFor="last_name" required error={errors.last_name?.message}>
                                    <Input id="last_name" {...register('last_name')} placeholder="Perez" />
                                </ModuleField>
                                <ModuleField label="Tipo de documento" required error={errors.document_type?.message}>
                                    <Controller
                                        name="document_type"
                                        control={control}
                                        render={({ field }) => (
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="dni">DNI</SelectItem>
                                                    <SelectItem value="ruc">RUC</SelectItem>
                                                    <SelectItem value="ce">CE</SelectItem>
                                                    <SelectItem value="passport">Pasaporte</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </ModuleField>
                                <ModuleField
                                    label="Numero de documento"
                                    htmlFor="document_number"
                                    required
                                    error={errors.document_number?.message}
                                >
                                    <Input id="document_number" {...register('document_number')} />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection title="Contacto y perfil" description="Datos utiles para atencion y segmentacion.">
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Email" htmlFor="email" error={errors.email?.message}>
                                    <Input id="email" type="email" {...register('email')} />
                                </ModuleField>
                                <ModuleField label="Telefono" htmlFor="phone" error={errors.phone?.message}>
                                    <Input id="phone" {...register('phone')} />
                                </ModuleField>
                                <ModuleField label="Fecha de nacimiento" htmlFor="birth_date" error={errors.birth_date?.message}>
                                    <Input id="birth_date" type="date" {...register('birth_date')} />
                                </ModuleField>
                                <ModuleField label="Genero" error={errors.gender?.message}>
                                    <Controller
                                        name="gender"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value || 'none'}
                                                onValueChange={(value) => field.onChange(value === 'none' ? '' : value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="No especificado" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">No especificado</SelectItem>
                                                    <SelectItem value="female">Femenino</SelectItem>
                                                    <SelectItem value="male">Masculino</SelectItem>
                                                    <SelectItem value="non_binary">No binario</SelectItem>
                                                    <SelectItem value="prefer_not_to_say">Prefiero no decirlo</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </ModuleField>
                                <div className="md:col-span-2">
                                    <ModuleField label="Notas" htmlFor="notes" error={errors.notes?.message}>
                                        <Textarea id="notes" {...register('notes')} rows={3} className="resize-none" />
                                    </ModuleField>
                                </div>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection title="Estado">
                            <Controller
                                name="is_active"
                                control={control}
                                render={({ field }) => (
                                    <ModuleCheckboxField
                                        id="is_active"
                                        label="Cliente activo"
                                        description="El cliente quedara disponible para ventas, pedidos y reportes."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref="/customers"
                            submitLabel="Crear cliente"
                            submittingLabel="Guardando cliente..."
                            isSubmitting={isSubmitting}
                        />
                    </ModuleForm>
                </form>
            </div>
        </AppLayout>
    );
}
