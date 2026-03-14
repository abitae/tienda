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
import { fetchStorefrontFeatureGroup, updateStorefrontFeatureGroup } from '@/services/storefront-admin.service';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Storefront', href: '/storefront/benefits' },
    { title: 'Editar bloque', href: '#' },
];

const emptyItem = () => ({ title: '', subtitle: '', description: '', icon: '', url: '', badge: '', is_active: true, sort_order: 0 });

export default function StorefrontBenefitsEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        section_key: 'benefits_strip',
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

        fetchStorefrontFeatureGroup(id)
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
                    description: child.description ?? '',
                    icon: child.icon ?? '',
                    url: child.url ?? '',
                    badge: child.badge ?? '',
                    is_active: child.is_active,
                    sort_order: child.sort_order ?? 0,
                })),
            }))
            .catch(() => toastError('No se pudo cargar el bloque'))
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
            await updateStorefrontFeatureGroup(id, {
                section_key: form.section_key,
                group_type: 'benefits',
                title: form.title || undefined,
                subtitle: form.subtitle || undefined,
                icon: form.icon || undefined,
                sort_order: form.sort_order,
                is_active: form.is_active,
                items: form.items.filter((item) => item.title.trim()),
            });
            toastSuccess('Bloque actualizado.');
            router.visit('/storefront/benefits');
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar bloque');
        } finally {
            setSaving(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar bloque de beneficios" />
            <div className="mx-auto max-w-4xl p-4">
                {loading ? <Skeleton className="h-80 w-full" /> : (
                    <Card>
                        <CardHeader><CardTitle>Editar bloque de beneficios</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2"><Label htmlFor="section_key">Seccion</Label><Input id="section_key" value={form.section_key} onChange={(event) => setForm((current) => ({ ...current, section_key: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="title">Titulo</Label><Input id="title" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="icon">Icono</Label><Input id="icon" value={form.icon} onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))} /></div>
                            </div>
                            <label className="flex items-center gap-2"><Checkbox checked={form.is_active} onCheckedChange={(checked) => setForm((current) => ({ ...current, is_active: checked === true }))} /><span className="text-sm">Activo</span></label>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label>Items de beneficios</Label>
                                    <Button type="button" variant="outline" size="sm" onClick={() => setForm((current) => ({ ...current, items: [...current.items, emptyItem()] }))}><Plus className="mr-2 h-4 w-4" />Agregar</Button>
                                </div>
                                {form.items.map((item, index) => (
                                    <div key={`benefit-item-${index}`} className="grid gap-3 rounded-lg border p-4 md:grid-cols-6">
                                        <Input placeholder="Titulo" value={item.title} onChange={(event) => updateItem(index, 'title', event.target.value)} />
                                        <Input placeholder="Subtitulo" value={item.subtitle} onChange={(event) => updateItem(index, 'subtitle', event.target.value)} />
                                        <Input placeholder="Descripcion" value={item.description} onChange={(event) => updateItem(index, 'description', event.target.value)} />
                                        <Input placeholder="Icono" value={item.icon} onChange={(event) => updateItem(index, 'icon', event.target.value)} />
                                        <Input placeholder="URL opcional" value={item.url} onChange={(event) => updateItem(index, 'url', event.target.value)} />
                                        <Button type="button" variant="ghost" size="icon" onClick={() => setForm((current) => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }))}><Trash2 className="h-4 w-4" /></Button>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => router.visit('/storefront/benefits')}>Cancelar</Button><Button onClick={submit} disabled={saving}>Guardar cambios</Button></div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
