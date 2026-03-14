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
import { ServerImageUpload } from '@/components/server-image-upload';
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
import { fetchCategory, fetchCategories, updateCategory  } from '@/services/category.service';
import type {CategoryFormData} from '@/services/category.service';
import type { BreadcrumbItem } from '@/types';
import type { Category } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Categorias', href: '/categories' },
    { title: 'Editar', href: '#' },
];

const schema = z.object({
    parent_id: z.number().nullable().optional(),
    name: z.string().trim().min(1, 'Nombre requerido').max(255),
    slug: z.string().trim().max(255).optional().or(z.literal('')),
    description: z.string().trim().optional().or(z.literal('')),
    image: z.string().trim().max(500).optional().or(z.literal('')),
    sort_order: z.coerce.number().min(0, 'Debe ser mayor o igual a 0').optional(),
    seo_title: z.string().trim().max(255).optional().or(z.literal('')),
    seo_description: z.string().trim().optional().or(z.literal('')),
    is_active: z.boolean().optional(),
});

type FormValues = z.input<typeof schema>;
type FormSubmitValues = z.output<typeof schema>;

export default function CategoriesEdit() {
    const id = useRouteId(1);
    const [category, setCategory] = useState<Category | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    const {
        register,
        control,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<FormValues, unknown, FormSubmitValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            parent_id: null,
            name: '',
            slug: '',
            description: '',
            image: '',
            sort_order: 0,
            seo_title: '',
            seo_description: '',
            is_active: true,
        },
    });
    const imageValue = watch('image');

    useEffect(() => {
        if (!id) {
            return;
        }

        Promise.all([
            fetchCategory(id),
            fetchCategories({ per_page: 500 }).then((response) =>
                Array.isArray(response) ? response : (response as { data?: Category[] }).data ?? [],
            ),
        ])
            .then(([selectedCategory, categoryList]) => {
                setCategory(selectedCategory);
                setCategories(categoryList.filter((item) => item.id !== selectedCategory.id));
                reset({
                    parent_id: selectedCategory.parent_id ?? null,
                    name: selectedCategory.name,
                    slug: selectedCategory.slug ?? '',
                    description: selectedCategory.description ?? '',
                    image: selectedCategory.image ?? '',
                    sort_order: selectedCategory.sort_order ?? 0,
                    seo_title: selectedCategory.seo_title ?? '',
                    seo_description: selectedCategory.seo_description ?? '',
                    is_active: selectedCategory.is_active ?? true,
                });
            })
            .catch(() => toastError('No se pudo cargar la categoria'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: FormSubmitValues) {
        if (!id) {
return;
}

        try {
            const payload: Partial<CategoryFormData> = {
                parent_id: values.parent_id ?? undefined,
                name: values.name,
                slug: values.slug || undefined,
                description: values.description || undefined,
                image: values.image || undefined,
                sort_order: values.sort_order,
                seo_title: values.seo_title || undefined,
                seo_description: values.seo_description || undefined,
                is_active: values.is_active ?? true,
            };
            await updateCategory(id, payload);
            toastSuccess('Categoria actualizada correctamente.');
            router.visit(`/categories/${id}`, { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al actualizar categoria');
        }
    }

    if (loading || !category) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar categoria" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-[560px] max-w-4xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Editar: ${category.name}`} />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Catalogo"
                    title="Editar categoria"
                    description="Se mantiene el mismo contrato visual de alta y edicion para evitar formularios divergentes."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de categoria"
                        description="Actualiza jerarquia, contenido y metadata sin romper el patron comun del catalogo."
                    >
                        <ModuleFormSection title="Estructura" description="Posicion de la categoria dentro del arbol.">
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Categoria padre" error={errors.parent_id?.message}>
                                    <Controller
                                        name="parent_id"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value != null ? String(field.value) : 'none'}
                                                onValueChange={(value) => field.onChange(value === 'none' ? null : Number(value))}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Ninguna" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">Ninguna</SelectItem>
                                                    {categories.map((item) => (
                                                        <SelectItem key={item.id} value={String(item.id)}>
                                                            {item.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </ModuleField>
                                <ModuleField label="Orden" htmlFor="sort_order" error={errors.sort_order?.message}>
                                    <Input id="sort_order" type="number" min={0} {...register('sort_order')} />
                                </ModuleField>
                                <ModuleField label="Nombre" htmlFor="name" required error={errors.name?.message}>
                                    <Input id="name" {...register('name')} />
                                </ModuleField>
                                <ModuleField label="Slug" htmlFor="slug" error={errors.slug?.message}>
                                    <Input id="slug" {...register('slug')} />
                                </ModuleField>
                                <div className="md:col-span-2">
                                    <ModuleField label="Descripcion" htmlFor="description" error={errors.description?.message}>
                                        <Textarea id="description" {...register('description')} rows={3} className="resize-none" />
                                    </ModuleField>
                                </div>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection title="Presentacion" description="Recursos visuales y contenido SEO.">
                            <div className="grid gap-4">
                                <ModuleField label="Imagen" htmlFor="image" error={errors.image?.message}>
                                    <div className="space-y-3">
                                        <Input id="image" {...register('image')} placeholder="uploads/categories/archivo.webp" />
                                        <ServerImageUpload
                                            label="Imagen de categoria"
                                            directory="categories"
                                            value={imageValue}
                                            onUploaded={(path) => setValue('image', path, { shouldDirty: true, shouldValidate: true })}
                                        />
                                    </div>
                                </ModuleField>
                                <ModuleField label="SEO title" htmlFor="seo_title" error={errors.seo_title?.message}>
                                    <Input id="seo_title" {...register('seo_title')} />
                                </ModuleField>
                                <ModuleField
                                    label="SEO description"
                                    htmlFor="seo_description"
                                    error={errors.seo_description?.message}
                                >
                                    <Textarea id="seo_description" {...register('seo_description')} rows={3} className="resize-none" />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection title="Estado" description="Visibilidad operativa de la categoria.">
                            <Controller
                                name="is_active"
                                control={control}
                                render={({ field }) => (
                                    <ModuleCheckboxField
                                        id="is_active"
                                        label="Categoria activa"
                                        description="La categoria permanecera disponible para productos, filtros y storefront."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref={id ? `/categories/${id}` : '/categories'}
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
