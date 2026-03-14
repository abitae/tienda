import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ServerImageUpload } from '@/components/server-image-upload';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchBrand, updateBrand } from '@/services/brand.service';
import type { BreadcrumbItem } from '@/types';

export default function BrandsEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        name: '',
        description: '',
        logo: '',
        cover_image: '',
        is_active: true,
        is_featured: false,
        sort_order: 0,
        seo_title: '',
        seo_description: '',
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchBrand(id)
            .then((item) => {
                setForm({
                    name: item.name,
                    description: item.description ?? '',
                    logo: item.logo ?? '',
                    cover_image: item.cover_image ?? '',
                    is_active: item.is_active,
                    is_featured: item.is_featured,
                    sort_order: item.sort_order ?? 0,
                    seo_title: item.seo_title ?? '',
                    seo_description: item.seo_description ?? '',
                });
            })
            .catch(() => toastError('No se pudo cargar la marca'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Marcas', href: '/brands' },
        { title: 'Editar', href: '#' },
    ];

    async function submit() {
        if (!id) {
            return;
        }

        setSaving(true);

        try {
            await updateBrand(id, {
                ...form,
                description: form.description || undefined,
                logo: form.logo || undefined,
                cover_image: form.cover_image || undefined,
                seo_title: form.seo_title || undefined,
                seo_description: form.seo_description || undefined,
            });
            toastSuccess('Marca actualizada.');
            router.visit(`/brands/${id}`);
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar marca');
        } finally {
            setSaving(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar marca" />
            <div className="mx-auto max-w-3xl p-4">
                {loading ? (
                    <Skeleton className="h-80 w-full" />
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>Editar marca</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nombre</Label>
                                    <Input id="name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="sort_order">Orden</Label>
                                    <Input id="sort_order" type="number" value={form.sort_order} onChange={(event) => setForm((current) => ({ ...current, sort_order: Number(event.target.value) || 0 }))} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Descripcion</Label>
                                <Textarea id="description" rows={4} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="logo">Logo</Label>
                                    <Input id="logo" value={form.logo} onChange={(event) => setForm((current) => ({ ...current, logo: event.target.value }))} />
                                    <ServerImageUpload label="Logo de marca" directory="brands/logos" value={form.logo} onUploaded={(path) => setForm((current) => ({ ...current, logo: path }))} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="cover_image">Portada</Label>
                                    <Input id="cover_image" value={form.cover_image} onChange={(event) => setForm((current) => ({ ...current, cover_image: event.target.value }))} />
                                    <ServerImageUpload label="Portada de marca" directory="brands/covers" value={form.cover_image} onUploaded={(path) => setForm((current) => ({ ...current, cover_image: path }))} />
                                </div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="seo_title">SEO titulo</Label>
                                    <Input id="seo_title" value={form.seo_title} onChange={(event) => setForm((current) => ({ ...current, seo_title: event.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="seo_description">SEO descripcion</Label>
                                    <Input id="seo_description" value={form.seo_description} onChange={(event) => setForm((current) => ({ ...current, seo_description: event.target.value }))} />
                                </div>
                            </div>
                            <div className="flex gap-6">
                                <label className="flex items-center gap-2">
                                    <Checkbox checked={form.is_active} onCheckedChange={(checked) => setForm((current) => ({ ...current, is_active: checked === true }))} />
                                    <span className="text-sm">Activa</span>
                                </label>
                                <label className="flex items-center gap-2">
                                    <Checkbox checked={form.is_featured} onCheckedChange={(checked) => setForm((current) => ({ ...current, is_featured: checked === true }))} />
                                    <span className="text-sm">Destacar en storefront</span>
                                </label>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => router.visit(`/brands/${id}`)}>Cancelar</Button>
                                <Button onClick={submit} disabled={saving || !form.name.trim()}>Guardar cambios</Button>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
