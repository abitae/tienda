import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ModuleField } from '@/components/modules/module-fields';
import {
    ModuleForm,
    ModuleFormActions,
    ModuleFormSection,
    ModulePageIntro,
} from '@/components/modules/module-form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchTag, updateTag  } from '@/services/tag.service';
import type {TagFormData} from '@/services/tag.service';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Etiquetas', href: '/tags' },
    { title: 'Editar', href: '#' },
];

const schema = z.object({
    name: z.string().trim().min(1, 'Nombre requerido').max(255),
    slug: z.string().trim().max(255).optional().or(z.literal('')),
});

type FormValues = z.infer<typeof schema>;

export default function TagsEdit() {
    const id = useRouteId(1);
    const [tag, setTag] = useState<Awaited<ReturnType<typeof fetchTag>> | null>(null);
    const [loading, setLoading] = useState(true);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { name: '', slug: '' },
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchTag(id)
            .then((response) => {
                setTag(response);
                reset({ name: response.name, slug: response.slug ?? '' });
            })
            .catch(() => toastError('Error al cargar etiqueta'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: FormValues) {
        if (!id) {
return;
}

        try {
            const payload: Partial<TagFormData> = {
                name: values.name,
                slug: values.slug || undefined,
            };
            await updateTag(id, payload);
            toastSuccess('Etiqueta actualizada.');
            router.visit('/tags', { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al actualizar etiqueta');
        }
    }

    if (loading || !tag) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar etiqueta" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-[300px] max-w-3xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Editar: ${tag.name}`} />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Catalogo"
                    title="Editar etiqueta"
                    description="La edicion respeta el mismo patron visual y de validacion que el alta."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl">
                    <ModuleForm
                        title="Ficha de etiqueta"
                        description="Actualiza los identificadores usados por filtros, catalogo y reportes."
                    >
                        <ModuleFormSection title="Datos generales">
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Nombre" htmlFor="name" required error={errors.name?.message}>
                                    <Input id="name" {...register('name')} />
                                </ModuleField>
                                <ModuleField label="Slug" htmlFor="slug" error={errors.slug?.message}>
                                    <Input id="slug" {...register('slug')} />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref={id ? `/tags/${id}` : '/tags'}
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
