import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchTag, updateTag, type TagFormData } from '@/services/tag.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastSuccess, toastError } from '@/lib/toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Etiquetas', href: '/tags' },
    { title: 'Editar', href: '#' },
];

const schema = z.object({
    name: z.string().min(1, 'Nombre requerido').max(255),
    slug: z.string().max(255).optional().or(z.literal('')),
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
            setLoading(false);
            return;
        }
        fetchTag(id)
            .then((t) => {
                setTag(t);
                reset({ name: t.name, slug: t.slug ?? '' });
            })
            .catch(() => toastError('Error al cargar etiqueta'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: FormValues) {
        if (!id) return;
        try {
            const payload: Partial<TagFormData> = {
                name: values.name,
                slug: values.slug || undefined,
            };
            await updateTag(id, payload);
            toastSuccess('Etiqueta actualizada.');
            router.visit('/tags', { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar etiqueta');
        }
    }

    if (loading || !tag) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar etiqueta" />
                <div className="p-4 max-w-xl">
                    <Skeleton className="h-8 w-48 mb-4" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Editar: ${tag.name}`} />
            <div className="p-4 max-w-xl">
                <h1 className="text-xl font-semibold mb-4">Editar etiqueta</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos de la etiqueta</CardTitle>
                            <CardDescription>Nombre y slug (opcional).</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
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
                                    {isSubmitting ? 'Guardando…' : 'Guardar cambios'}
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
