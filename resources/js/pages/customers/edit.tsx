import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router } from '@inertiajs/react';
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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchCustomer, updateCustomer  } from '@/services/customer.service';
import type {CustomerFormData} from '@/services/customer.service';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Clientes', href: '/customers' },
    { title: 'Editar', href: '#' },
];

const documentTypes = ['dni', 'ruc', 'ce', 'passport'] as const;
const genderOptions = ['female', 'male', 'non_binary', 'prefer_not_to_say'] as const;

const schema = z.object({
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

function toDateInput(value?: string | null): string {
    if (!value) {
return '';
}

    return value.slice(0, 10);
}

export default function CustomersEdit() {
    const id = useRouteId(1);
    const [customer, setCustomer] = useState<Awaited<ReturnType<typeof fetchCustomer>> | null>(null);
    const [loading, setLoading] = useState(true);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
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
        if (!id) {
            return;
        }

        fetchCustomer(id)
            .then((response) => {
                setCustomer(response);
                reset({
                    first_name: response.first_name,
                    last_name: response.last_name,
                    document_type: response.document_type as FormValues['document_type'],
                    document_number: response.document_number,
                    email: response.email ?? '',
                    phone: response.phone ?? '',
                    birth_date: toDateInput(response.birth_date),
                    gender: (response.gender as FormValues['gender']) ?? '',
                    notes: response.notes ?? '',
                    is_active: response.is_active ?? true,
                });
            })
            .catch(() => toastError('Error al cargar cliente'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: FormValues) {
        if (!id) {
return;
}

        try {
            const payload: Partial<CustomerFormData> = {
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
            await updateCustomer(id, payload);
            toastSuccess('Cliente actualizado correctamente.');
            router.visit(`/customers/${id}`, { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al actualizar cliente');
        }
    }

    if (loading || !customer) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar cliente" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-[520px] max-w-4xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Editar: ${customer.first_name} ${customer.last_name}`} />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Comercial"
                    title="Editar cliente"
                    description="La edicion conserva el mismo contrato y distribucion de campos que el alta."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de cliente"
                        description="Actualiza datos personales, documento, segmentacion y estado operativo."
                    >
                        <ModuleFormSection title="Identidad">
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Nombre" htmlFor="first_name" required error={errors.first_name?.message}>
                                    <Input id="first_name" {...register('first_name')} />
                                </ModuleField>
                                <ModuleField label="Apellido" htmlFor="last_name" required error={errors.last_name?.message}>
                                    <Input id="last_name" {...register('last_name')} />
                                </ModuleField>
                                <ModuleField label="Tipo de documento" error={errors.document_type?.message}>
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

                        <ModuleFormSection title="Contacto y perfil">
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
                                        description="El cliente seguira disponible para pedidos, pagos y reportes."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref={id ? `/customers/${id}` : '/customers'}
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
