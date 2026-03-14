import { Head, router } from '@inertiajs/react';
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
import { fetchCategories } from '@/services/category.service';
import { fetchStorefrontBanners, fetchStorefrontCategoryFloor, updateStorefrontCategoryFloor } from '@/services/storefront-admin.service';
import type { BreadcrumbItem } from '@/types';
import type { Category, StorefrontBanner } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Storefront', href: '/storefront/floors' },
    { title: 'Editar floor', href: '#' },
];

export default function StorefrontFloorEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [banners, setBanners] = useState<StorefrontBanner[]>([]);
    const [form, setForm] = useState({
        category_id: 0,
        banner_id: 0,
        title_override: '',
        product_source: 'featured',
        product_limit: 6,
        sort_order: 0,
        is_active: true,
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        Promise.all([
            fetchCategories({ per_page: 500 }).then((response) => Array.isArray(response) ? response : response.data),
            fetchStorefrontBanners({ per_page: 100 }).then((response) => response.data),
            fetchStorefrontCategoryFloor(id),
        ]).then(([categoryList, bannerList, item]) => {
            setCategories(categoryList.filter((category) => category.parent_id === null));
            setBanners(bannerList);
            setForm({
                category_id: item.category_id,
                banner_id: item.banner_id ?? 0,
                title_override: item.title_override ?? '',
                product_source: item.product_source,
                product_limit: item.product_limit,
                sort_order: item.sort_order ?? 0,
                is_active: item.is_active,
            });
        }).catch(() => toastError('No se pudo cargar el floor')).finally(() => setLoading(false));
    }, [id]);

    async function submit() {
        if (!id) {
            return;
        }

        setSaving(true);

        try {
            await updateStorefrontCategoryFloor(id, {
                category_id: form.category_id,
                banner_id: form.banner_id || undefined,
                title_override: form.title_override || undefined,
                product_source: form.product_source,
                product_limit: form.product_limit,
                sort_order: form.sort_order,
                is_active: form.is_active,
            });
            toastSuccess('Floor actualizado.');
            router.visit('/storefront/floors');
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar floor');
        } finally {
            setSaving(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar floor storefront" />
            <div className="mx-auto max-w-3xl p-4">
                {loading ? <Skeleton className="h-80 w-full" /> : (
                    <Card>
                        <CardHeader><CardTitle>Editar floor de categoria</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2"><Label htmlFor="category_id">Categoria</Label><select id="category_id" className="w-full rounded-md border px-3 py-2 text-sm" value={form.category_id} onChange={(event) => setForm((current) => ({ ...current, category_id: Number(event.target.value) }))}><option value={0}>Selecciona una categoria</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
                            <div className="space-y-2"><Label htmlFor="banner_id">Banner lateral</Label><select id="banner_id" className="w-full rounded-md border px-3 py-2 text-sm" value={form.banner_id} onChange={(event) => setForm((current) => ({ ...current, banner_id: Number(event.target.value) }))}><option value={0}>Sin banner</option>{banners.map((item) => <option key={item.id} value={item.id}>{item.section_key} - {item.title ?? 'Sin titulo'}</option>)}</select></div>
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2"><Label htmlFor="title_override">Titulo visible</Label><Input id="title_override" value={form.title_override} onChange={(event) => setForm((current) => ({ ...current, title_override: event.target.value }))} /></div>
                                <div className="space-y-2"><Label htmlFor="product_source">Fuente</Label><select id="product_source" className="w-full rounded-md border px-3 py-2 text-sm" value={form.product_source} onChange={(event) => setForm((current) => ({ ...current, product_source: event.target.value }))}><option value="featured">featured</option><option value="latest">latest</option><option value="sale">sale</option></select></div>
                                <div className="space-y-2"><Label htmlFor="product_limit">Limite</Label><Input id="product_limit" type="number" min={4} max={8} value={form.product_limit} onChange={(event) => setForm((current) => ({ ...current, product_limit: Number(event.target.value) || 6 }))} /></div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2"><Label htmlFor="sort_order">Orden</Label><Input id="sort_order" type="number" value={form.sort_order} onChange={(event) => setForm((current) => ({ ...current, sort_order: Number(event.target.value) || 0 }))} /></div>
                                <label className="mt-8 flex items-center gap-2"><Checkbox checked={form.is_active} onCheckedChange={(checked) => setForm((current) => ({ ...current, is_active: checked === true }))} /><span className="text-sm">Activo</span></label>
                            </div>
                            <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => router.visit('/storefront/floors')}>Cancelar</Button><Button onClick={submit} disabled={saving || !form.category_id}>Guardar cambios</Button></div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
