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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createTag, type TagFormData } from '@/services/tag.service';
import { fetchCompanies } from '@/services/company.service';
import type { Company } from '@/types/entities';
import { toastSuccess, toastError } from '@/lib/toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Etiquetas', href: '/tags' },
    { title: 'Crear', href: '/tags/create' },
];

const schema = z.object({
    company_id: z.number().min(0).optional(),
    name: z.string().min(1, 'Nombre requerido').max(255),
    slug: z.string().max(255).optional().or(z.literal('')),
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
                .then((res) => setCompanies(res.data ?? []))
                .catch(() => toastError('Error al cargar empresas'));
        } else if (authUser?.company_id) {
            setValue('company_id', authUser.company_id);
        }
    }, [isSuperAdmin, authUser?.company_id, setValue]);

    async function onSubmit(values: FormValues) {
        try {
            const payload: TagFormData = {
                name: values.name,
                slug: values.slug || undefined,
            };
            if (isSuperAdmin && values.company_id) payload.company_id = values.company_id;
            const tag = await createTag(payload);
            toastSuccess('Etiqueta creada correctamente.');
            router.visit('/tags', { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al crear etiqueta');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva etiqueta" />
            <div className="p-4 max-w-xl">
                <h1 className="text-xl font-semibold mb-4">Nueva etiqueta</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos de la etiqueta</CardTitle>
                            <CardDescription>Nombre y slug (opcional).</CardDescription>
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
                                <Label htmlFor="name">Nombre *</Label>
                                <Input id="name" {...register('name')} placeholder="Ej. Oferta" />
                                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="slug">Slug</Label>
                                <Input id="slug" {...register('slug')} placeholder="Ej. oferta (opcional)" />
                                {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
                            </div>
                            <div className="flex gap-2 pt-2">
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Guardando…' : 'Crear etiqueta'}
                                </Button>
                                <Button type="button" variant="outline" onClick={() => router.visit('/tags')}>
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
