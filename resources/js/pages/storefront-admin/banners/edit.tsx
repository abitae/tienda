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
import { fetchStorefrontBanner, updateStorefrontBanner } from '@/services/storefront-admin.service';
import { STOREFRONT_BANNER_SECTIONS } from '@/storefront/banner-sections';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Storefront', href: '/storefront/banners' },
    { title: 'Editar banner', href: '#' },
];

export default function StorefrontBannerEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        section_key: '',
        title: '',
        subtitle: '',
        description: '',
        image: '',
        mobile_image: '',
        cta_label: '',
        cta_url: '',
        badge: '',
        background_style: '',
        starts_at: '',
        ends_at: '',
        sort_order: 0,
        is_active: true,
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchStorefrontBanner(id)
            .then((item) => setForm({
                section_key: item.section_key,
                title: item.title ?? '',
                subtitle: item.subtitle ?? '',
                description: item.description ?? '',
                image: item.image ?? '',
                mobile_image: item.mobile_image ?? '',
                cta_label: item.cta_label ?? '',
                cta_url: item.cta_url ?? '',
                badge: item.badge ?? '',
                background_style: item.background_style ?? '',
                starts_at: item.starts_at ? item.starts_at.slice(0, 16) : '',
                ends_at: item.ends_at ? item.ends_at.slice(0, 16) : '',
                sort_order: item.sort_order ?? 0,
                is_active: item.is_active,
            }))
            .catch(() => toastError('No se pudo cargar el banner'))
            .finally(() => setLoading(false));
    }, [id]);

    async function submit() {
        if (!id) {
            return;
        }

        setSaving(true);

        try {
            await updateStorefrontBanner(id, {
                ...form,
                title: form.title || undefined,
                subtitle: form.subtitle || undefined,
                description: form.description || undefined,
                image: form.image || undefined,
                mobile_image: form.mobile_image || undefined,
                cta_label: form.cta_label || undefined,
                cta_url: form.cta_url || undefined,
                badge: form.badge || undefined,
                background_style: form.background_style || undefined,
                starts_at: form.starts_at || undefined,
                ends_at: form.ends_at || undefined,
            });
            toastSuccess('Banner actualizado.');
            router.visit('/storefront/banners');
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar banner');
        } finally {
            setSaving(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar banner storefront" />
            <div className="mx-auto max-w-4xl p-4">
                {loading ? <Skeleton className="h-80 w-full" /> : (
                    <Card>
                        <CardHeader><CardTitle>Editar banner</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="section_key">Seccion Megastore</Label>
                                    <select
                                        id="section_key"
                                        className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm shadow-xs"
                                        value={STOREFRONT_BANNER_SECTIONS.some((s) => s.value === form.section_key) ? form.section_key : form.section_key}
                                        onChange={(event) => setForm((current) => ({ ...current, section_key: event.target.value }))}
                                    >
                                        {!STOREFRONT_BANNER_SECTIONS.some((s) => s.value === form.section_key) && form.section_key ? (
                                            <option value={form.section_key}>{form.section_key} (custom)</option>
                                        ) : null}
                                        {STOREFRONT_BANNER_SECTIONS.map((section) => (
                                            <option key={section.value} value={section.value}>{section.label}</option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-muted-foreground">Mapea al layout Ecom Home 4 (plantilla Megastore).</p>
                                </div>
                                <div className="space-y-2"><Label htmlFor="badge">Badge</Label><Input id="badge" value={form.badge} onChange={(event) => setForm((current) => ({ ...current, badge: event.target.value }))} /></div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2"><Label htmlFor="title">Titulo</Label><Input id="title" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="subtitle">Subtitulo</Label><Input id="subtitle" value={form.subtitle} onChange={(event) => setForm((current) => ({ ...current, subtitle: event.target.value }))} /></div>
                            </div>
                            <div className="space-y-2"><Label htmlFor="description">Descripcion</Label><Textarea id="description" rows={4} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} /></div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2"><Label htmlFor="image">Imagen desktop</Label><Input id="image" value={form.image} onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))} /><ServerImageUpload label="Banner desktop" directory="storefront/banners" value={form.image} onUploaded={(path) => setForm((current) => ({ ...current, image: path }))} /></div>
                                <div className="space-y-2"><Label htmlFor="mobile_image">Imagen mobile</Label><Input id="mobile_image" value={form.mobile_image} onChange={(event) => setForm((current) => ({ ...current, mobile_image: event.target.value }))} /><ServerImageUpload label="Banner mobile" directory="storefront/banners/mobile" value={form.mobile_image} onUploaded={(path) => setForm((current) => ({ ...current, mobile_image: path }))} /></div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2"><Label htmlFor="cta_label">CTA label</Label><Input id="cta_label" value={form.cta_label} onChange={(event) => setForm((current) => ({ ...current, cta_label: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="cta_url">CTA URL</Label><Input id="cta_url" value={form.cta_url} onChange={(event) => setForm((current) => ({ ...current, cta_url: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="background_style">Estilo</Label><Input id="background_style" value={form.background_style} onChange={(event) => setForm((current) => ({ ...current, background_style: event.target.value }))} /></div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2"><Label htmlFor="starts_at">Inicio</Label><Input id="starts_at" type="datetime-local" value={form.starts_at} onChange={(event) => setForm((current) => ({ ...current, starts_at: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="ends_at">Fin</Label><Input id="ends_at" type="datetime-local" value={form.ends_at} onChange={(event) => setForm((current) => ({ ...current, ends_at: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="sort_order">Orden</Label><Input id="sort_order" type="number" value={form.sort_order} onChange={(event) => setForm((current) => ({ ...current, sort_order: Number(event.target.value) || 0 }))} /></div>
                            </div>
                            <label className="flex items-center gap-2"><Checkbox checked={form.is_active} onCheckedChange={(checked) => setForm((current) => ({ ...current, is_active: checked === true }))} /><span className="text-sm">Activo</span></label>
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => router.visit('/storefront/banners')}>Cancelar</Button>
                                <Button onClick={submit} disabled={saving || !form.section_key.trim()}>Guardar cambios</Button>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
