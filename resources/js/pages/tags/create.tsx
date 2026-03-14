import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { ModuleField } from '@/components/modules/module-fields';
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
import { fetchCompanies } from '@/services/company.service';
import { createTag  } from '@/services/tag.service';
import type {TagFormData} from '@/services/tag.service';
import type { BreadcrumbItem } from '@/types';
import type { Company } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Etiquetas', href: '/tags' },
    { title: 'Crear', href: '/tags/create' },
];

const schema = z.object({
    company_id: z.number().min(0).optional(),
    name: z.string().trim().min(1, 'Nombre requerido').max(255),
    slug: z.string().trim().max(255).optional().or(z.literal('')),
});

type FormValues = z.infer<typeof schema>;

export default function TagsCreate() {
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
        defaultValues: { company_id: authUser?.company_id ?? 0, name: '', slug: '' },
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
            const payload: TagFormData = {
                company_id: isSuperAdmin && values.company_id ? values.company_id : undefined,
                name: values.name,
                slug: values.slug || undefined,
            };
            await createTag(payload);
            toastSuccess('Etiqueta creada correctamente.');
            router.visit('/tags', { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al crear etiqueta');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva etiqueta" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Catalogo"
                    title="Nueva etiqueta"
                    description="Las etiquetas ahora comparten el mismo patron de formulario que categorias, productos y clientes."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl">
                    <ModuleForm
                        title="Ficha de etiqueta"
                        description="Usa nombres cortos y un slug consistente para mantener filtros y catalogo limpios."
                    >
                        <ModuleFormSection title="Datos generales" description="Identificacion simple y consistente.">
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
                                <ModuleField label="Nombre" htmlFor="name" required error={errors.name?.message}>
                                    <Input id="name" {...register('name')} placeholder="Oferta" />
                                </ModuleField>
                                <ModuleField label="Slug" htmlFor="slug" error={errors.slug?.message}>
                                    <Input id="slug" {...register('slug')} placeholder="oferta" />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref="/tags"
                            submitLabel="Crear etiqueta"
                            submittingLabel="Guardando etiqueta..."
                            isSubmitting={isSubmitting}
                        />
                    </ModuleForm>
                </form>
            </div>
        </AppLayout>
    );
}
