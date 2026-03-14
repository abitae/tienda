import { Head, router } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchStorefrontFooterColumn, updateStorefrontFooterColumn } from '@/services/storefront-admin.service';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Storefront', href: '/storefront/footer' },
    { title: 'Editar columna', href: '#' },
];

const emptyItem = () => ({ title: '', subtitle: '', url: '', badge: '', is_active: true, sort_order: 0 });

export default function StorefrontFooterEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        section_key: 'footer_help',
        title: '',
        subtitle: '',
        icon: '',
        sort_order: 0,
        is_active: true,
        items: [emptyItem()],
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchStorefrontFooterColumn(id)
            .then((item) => setForm({
                section_key: item.section_key,
                title: item.title ?? '',
                subtitle: item.subtitle ?? '',
                icon: item.icon ?? '',
                sort_order: item.sort_order ?? 0,
                is_active: item.is_active,
                items: (item.items ?? []).map((child) => ({
                    title: child.title,
                    subtitle: child.subtitle ?? '',
                    url: child.url ?? '',
                    badge: child.badge ?? '',
                    is_active: child.is_active,
                    sort_order: child.sort_order ?? 0,
                })),
            }))
            .catch(() => toastError('No se pudo cargar la columna'))
            .finally(() => setLoading(false));
    }, [id]);

    function updateItem(index: number, field: string, value: string | boolean | number) {
        setForm((current) => ({
            ...current,
            items: current.items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item),
        }));
    }

    async function submit() {
        if (!id) {
            return;
        }

        setSaving(true);

        try {
            await updateStorefrontFooterColumn(id, {
                section_key: form.section_key,
                title: form.title || undefined,
                subtitle: form.subtitle || undefined,
                icon: form.icon || undefined,
                sort_order: form.sort_order,
                is_active: form.is_active,
                items: form.items.filter((item) => item.title.trim()),
            });
            toastSuccess('Columna actualizada.');
            router.visit('/storefront/footer');
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar columna');
        } finally {
            setSaving(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar columna footer" />
            <div className="mx-auto max-w-4xl p-4">
                {loading ? <Skeleton className="h-80 w-full" /> : (
                    <Card>
                        <CardHeader><CardTitle>Editar columna del footer</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2"><Label htmlFor="section_key">Seccion</Label><Input id="section_key" value={form.section_key} onChange={(event) => setForm((current) => ({ ...current, section_key: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="title">Titulo</Label><Input id="title" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} /></div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2"><Label htmlFor="subtitle">Subtitulo</Label><Input id="subtitle" value={form.subtitle} onChange={(event) => setForm((current) => ({ ...current, subtitle: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="icon">Icono</Label><Input id="icon" value={form.icon} onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="sort_order">Orden</Label><Input id="sort_order" type="number" value={form.sort_order} onChange={(event) => setForm((current) => ({ ...current, sort_order: Number(event.target.value) || 0 }))} /></div>
                            </div>
                            <label className="flex items-center gap-2"><Checkbox checked={form.is_active} onCheckedChange={(checked) => setForm((current) => ({ ...current, is_active: checked === true }))} /><span className="text-sm">Activa</span></label>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label>Items</Label>
                                    <Button type="button" variant="outline" size="sm" onClick={() => setForm((current) => ({ ...current, items: [...current.items, emptyItem()] }))}><Plus className="mr-2 h-4 w-4" />Agregar item</Button>
                                </div>
                                {form.items.map((item, index) => (
                                    <div key={`footer-item-${index}`} className="grid gap-3 rounded-lg border p-4 md:grid-cols-5">
                                        <Input placeholder="Titulo" value={item.title} onChange={(event) => updateItem(index, 'title', event.target.value)} />
                                        <Input placeholder="Subtitulo" value={item.subtitle} onChange={(event) => updateItem(index, 'subtitle', event.target.value)} />
                                        <Input placeholder="URL" value={item.url} onChange={(event) => updateItem(index, 'url', event.target.value)} />
                                        <Input placeholder="Badge" value={item.badge} onChange={(event) => updateItem(index, 'badge', event.target.value)} />
                                        <Button type="button" variant="ghost" size="icon" onClick={() => setForm((current) => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }))}><Trash2 className="h-4 w-4" /></Button>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => router.visit('/storefront/footer')}>Cancelar</Button><Button onClick={submit} disabled={saving}>Guardar cambios</Button></div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
