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
import { ServerImageUpload } from '@/components/server-image-upload';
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
import { createCategory, fetchCategories  } from '@/services/category.service';
import type {CategoryFormData} from '@/services/category.service';
import { fetchCompanies } from '@/services/company.service';
import type { BreadcrumbItem } from '@/types';
import type { Category, Company } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Categorias', href: '/categories' },
    { title: 'Crear', href: '/categories/create' },
];

const schema = z.object({
    company_id: z.number().min(0).optional(),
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

export default function CategoriesCreate() {
    const { props } = usePage<{ auth?: { user?: { company_id?: number | null } } }>();
    const authUser = props.auth?.user;
    const isSuperAdmin = authUser?.company_id == null;
    const [companies, setCompanies] = useState<Company[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);

    const {
        register,
        control,
        handleSubmit,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<FormValues, unknown, FormSubmitValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            company_id: authUser?.company_id ?? 0,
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
        fetchCategories({ per_page: 500 })
            .then((response) => {
                const list = Array.isArray(response)
                    ? response
                    : (response as { data?: Category[] }).data ?? [];
                setCategories(list);
            })
            .catch(() => toastError('Error al cargar categorias'));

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

    async function onSubmit(values: FormSubmitValues) {
        try {
            const payload: CategoryFormData = {
                company_id: isSuperAdmin && values.company_id ? values.company_id : undefined,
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
            await createCategory(payload);
            toastSuccess('Categoria creada correctamente.');
            router.visit('/categories', { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al crear categoria');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva categoria" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Catalogo"
                    title="Nueva categoria"
                    description="Las categorias usan la misma jerarquia visual y de validacion que el resto de maestros del catalogo."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de categoria"
                        description="Define estructura jerarquica, contenido descriptivo y metadata SEO."
                    >
                        <ModuleFormSection
                            title="Estructura"
                            description="Relaciona la categoria con su empresa y su categoria padre cuando corresponda."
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
                                                    {categories.map((category) => (
                                                        <SelectItem key={category.id} value={String(category.id)}>
                                                            {category.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </ModuleField>
                                <ModuleField label="Nombre" htmlFor="name" required error={errors.name?.message}>
                                    <Input id="name" {...register('name')} placeholder="Electronica" />
                                </ModuleField>
                                <ModuleField label="Slug" htmlFor="slug" error={errors.slug?.message}>
                                    <Input id="slug" {...register('slug')} placeholder="electronica" />
                                </ModuleField>
                                <div className="md:col-span-2">
                                    <ModuleField label="Descripcion" htmlFor="description" error={errors.description?.message}>
                                        <Textarea id="description" {...register('description')} rows={3} className="resize-none" />
                                    </ModuleField>
                                </div>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection
                            title="Presentacion"
                            description="Recursos visuales y prioridad de despliegue dentro del catalogo."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField
                                    label="Imagen"
                                    htmlFor="image"
                                    error={errors.image?.message}
                                    description="Ruta interna o URL de la imagen principal."
                                >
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
                                <ModuleField label="Orden" htmlFor="sort_order" error={errors.sort_order?.message}>
                                    <Input id="sort_order" type="number" min={0} {...register('sort_order')} />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection
                            title="SEO"
                            description="Metadata opcional para storefronts y paginas publicas."
                        >
                            <div className="grid gap-4">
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
                                <Controller
                                    name="is_active"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="is_active"
                                            label="Categoria activa"
                                            description="Solo las categorias activas deben mostrarse en listados operativos."
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                            </div>
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref="/categories"
                            submitLabel="Crear categoria"
                            submittingLabel="Guardando categoria..."
                            isSubmitting={isSubmitting}
                        />
                    </ModuleForm>
                </form>
            </div>
        </AppLayout>
    );
}
