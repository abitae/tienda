import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createCategory, fetchCategories, type CategoryFormData } from '@/services/category.service';
import { fetchCompanies } from '@/services/company.service';
import type { Category, Company } from '@/types/entities';
import { toastSuccess, toastError } from '@/lib/toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Categorías', href: '/categories' },
    { title: 'Crear', href: '/categories/create' },
];

const schema = z.object({
    company_id: z.number().min(0).optional(),
    parent_id: z.number().nullable().optional(),
    name: z.string().min(1, 'Nombre requerido').max(255),
    slug: z.string().max(255).optional().or(z.literal('')),
    description: z.string().optional().or(z.literal('')),
    sort_order: z.coerce.number().min(0).optional(),
    is_active: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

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
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            company_id: authUser?.company_id ?? 0,
            parent_id: null,
            name: '',
            slug: '',
            description: '',
            sort_order: 0,
            is_active: true,
        },
    });

    useEffect(() => {
        fetchCategories({ per_page: 500 })
            .then((r) => {
                const list = Array.isArray(r) ? r : (r as { data?: Category[] }).data ?? [];
                setCategories(list);
            })
            .catch(() => toastError('Error al cargar categorías'));
        if (isSuperAdmin) {
            fetchCompanies({ per_page: 500 })
                .then((res) => setCompanies(res.data ?? []))
                .catch(() => toastError('Error al cargar empresas'));
        } else if (authUser?.company_id) {
            setValue('company_id', authUser.company_id);
        }
    }, [isSuperAdmin, authUser?.company_id, setValue]);

    async function onSubmit(values: FormValues) {
        try {
            const payload: CategoryFormData = {
                name: values.name,
                parent_id: values.parent_id ?? undefined,
                slug: values.slug || undefined,
                description: values.description || undefined,
                sort_order: values.sort_order,
                is_active: values.is_active ?? true,
            };
            if (isSuperAdmin && values.company_id) payload.company_id = values.company_id;
            const category = await createCategory(payload);
            toastSuccess('Categoría creada correctamente.');
            router.visit('/categories', { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al crear categoría');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva categoría" />
            <div className="p-4 max-w-xl">
                <h1 className="text-xl font-semibold mb-4">Nueva categoría</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos de la categoría</CardTitle>
                            <CardDescription>Nombre, padre (opcional) y estado.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isSuperAdmin && (
                                <div className="space-y-2">
                                    <Label>Empresa *</Label>
                                    <Controller
                                        name="company_id"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value ? String(field.value) : ''}
                                                onValueChange={(v) => field.onChange(v ? Number(v) : 0)}
                                            >
                                                <SelectTrigger><SelectValue placeholder="Seleccione empresa" /></SelectTrigger>
                                                <SelectContent>
                                                    {companies.map((c) => (
                                                        <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label>Categoría padre</Label>
                                <Controller
                                    name="parent_id"
                                    control={control}
                                    render={({ field }) => (
                                        <Select
                                            value={field.value != null ? String(field.value) : 'none'}
                                            onValueChange={(v) => field.onChange(v === 'none' ? null : Number(v))}
                                        >
                                            <SelectTrigger><SelectValue placeholder="Ninguna (raíz)" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">Ninguna (raíz)</SelectItem>
                                                {categories.map((c) => (
                                                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nombre *</Label>
                                    <Input id="name" {...register('name')} placeholder="Ej. Electrónica" />
                                    {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="slug">Slug</Label>
                                    <Input id="slug" {...register('slug')} placeholder="electronica (opcional)" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Descripción</Label>
                                <Textarea id="description" {...register('description')} rows={2} className="resize-none" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="sort_order">Orden</Label>
                                <Input id="sort_order" type="number" min={0} {...register('sort_order')} />
                            </div>
                            <Controller
                                name="is_active"
                                control={control}
                                render={({ field }) => (
                                    <div className="flex items-center gap-2">
                                        <Checkbox id="is_active" checked={field.value} onCheckedChange={field.onChange} />
                                        <Label htmlFor="is_active">Activa</Label>
                                    </div>
                                )}
                            />
                            <div className="flex gap-2 pt-2">
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Guardando…' : 'Crear categoría'}
                                </Button>
                                <Button type="button" variant="outline" onClick={() => router.visit('/categories')}>
                                    Cancelar
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
