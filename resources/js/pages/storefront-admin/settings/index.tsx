import { Head } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { fetchStorefrontSettings, updateStorefrontSettings } from '@/services/storefront-admin.service';
import { STOREFRONT_TEMPLATES } from '@/storefront/templates';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Storefront', href: '/storefront/settings' },
    { title: 'Configuracion visual', href: '/storefront/settings' },
];

type LinkItem = {
    label: string;
    url: string;
};

type PolicyItem = {
    label: string;
    value: string;
};

type BadgeItem = {
    label: string;
};

type HomeCardItem = {
    title: string;
    eyebrow: string;
    description: string;
    cta_label: string;
    cta_url: string;
    product_source: string;
};

const PRODUCT_SOURCE_OPTIONS = [
    { value: 'featured', label: 'Destacados' },
    { value: 'latest', label: 'Nuevos' },
    { value: 'sale', label: 'Ofertas' },
];

function SectionTitle({ title, description }: { title: string; description?: string }) {
    return (
        <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
            {description ? <p className="text-sm text-slate-600">{description}</p> : null}
        </div>
    );
}

function ArraySection({
    title,
    description,
    onAdd,
    children,
}: {
    title: string;
    description?: string;
    onAdd: () => void;
    children: ReactNode;
}) {
    return (
        <div className="space-y-4 rounded-xl border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-4">
                <SectionTitle title={title} description={description} />
                <Button type="button" variant="outline" onClick={onAdd}>
                    <Plus className="mr-2 size-4" />
                    Agregar
                </Button>
            </div>
            <div className="space-y-3">{children}</div>
        </div>
    );
}

export default function StorefrontSettingsIndex() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        template_key: 'megastore',
        accent_color: '#fd9636',
        accent_color_soft: '#5bc694',
        store_name: '',
        store_tagline: '',
        store_description: '',
        topbar_message: '',
        hero_search_placeholder: '',
        home_categories_title: '',
        home_categories_subtitle: '',
        home_brands_title: '',
        home_brands_subtitle: '',
        home_featured_title: '',
        home_featured_subtitle: '',
        newsletter_title: '',
        newsletter_description: '',
        footer_legal: '',
        topbar_links: [] as LinkItem[],
        store_policies: [] as PolicyItem[],
        social_links: [] as LinkItem[],
        payment_badges: [] as BadgeItem[],
        home_featured_cards: [] as HomeCardItem[],
    });

    useEffect(() => {
        fetchStorefrontSettings()
            .then((item) =>
                setForm({
                    template_key: item.template_key ?? 'megastore',
                    accent_color: item.accent_color ?? '#fd9636',
                    accent_color_soft: item.accent_color_soft ?? '#5bc694',
                    store_name: item.store_name ?? '',
                    store_tagline: item.store_tagline ?? '',
                    store_description: item.store_description ?? '',
                    topbar_message: item.topbar_message ?? '',
                    hero_search_placeholder: item.hero_search_placeholder ?? '',
                    home_categories_title: item.home_categories_title ?? '',
                    home_categories_subtitle: item.home_categories_subtitle ?? '',
                    home_brands_title: item.home_brands_title ?? '',
                    home_brands_subtitle: item.home_brands_subtitle ?? '',
                    home_featured_title: item.home_featured_title ?? '',
                    home_featured_subtitle: item.home_featured_subtitle ?? '',
                    newsletter_title: item.newsletter_title ?? '',
                    newsletter_description: item.newsletter_description ?? '',
                    footer_legal: item.footer_legal ?? '',
                    topbar_links: item.topbar_links ?? [],
                    store_policies: item.store_policies ?? [],
                    social_links: item.social_links ?? [],
                    payment_badges: item.payment_badges ?? [],
                    home_featured_cards: (item.home_featured_cards ?? []).map((card) => ({
                        title: card.title,
                        eyebrow: card.eyebrow ?? '',
                        description: card.description ?? '',
                        cta_label: card.cta_label ?? '',
                        cta_url: card.cta_url ?? '',
                        product_source: card.product_source ?? 'featured',
                    })),
                }),
            )
            .catch(() => toastError('No se pudo cargar la configuracion storefront'))
            .finally(() => setLoading(false));
    }, []);

    async function submit() {
        setSaving(true);

        try {
            await updateStorefrontSettings({
                template_key: form.template_key || 'megastore',
                accent_color: form.accent_color || undefined,
                accent_color_soft: form.accent_color_soft || undefined,
                store_name: form.store_name || undefined,
                store_tagline: form.store_tagline || undefined,
                store_description: form.store_description || undefined,
                topbar_message: form.topbar_message || undefined,
                hero_search_placeholder: form.hero_search_placeholder || undefined,
                home_categories_title: form.home_categories_title || undefined,
                home_categories_subtitle: form.home_categories_subtitle || undefined,
                home_brands_title: form.home_brands_title || undefined,
                home_brands_subtitle: form.home_brands_subtitle || undefined,
                home_featured_title: form.home_featured_title || undefined,
                home_featured_subtitle: form.home_featured_subtitle || undefined,
                newsletter_title: form.newsletter_title || undefined,
                newsletter_description: form.newsletter_description || undefined,
                footer_legal: form.footer_legal || undefined,
                topbar_links: form.topbar_links.filter((item) => item.label.trim() && item.url.trim()),
                store_policies: form.store_policies.filter((item) => item.label.trim() && item.value.trim()),
                social_links: form.social_links.filter((item) => item.label.trim() && item.url.trim()),
                payment_badges: form.payment_badges.filter((item) => item.label.trim()),
                home_featured_cards: form.home_featured_cards.filter((item) => item.title.trim()).map((item) => ({
                    title: item.title,
                    eyebrow: item.eyebrow || undefined,
                    description: item.description || undefined,
                    cta_label: item.cta_label || undefined,
                    cta_url: item.cta_url || undefined,
                    product_source: item.product_source || 'featured',
                })),
            });
            toastSuccess('Configuracion storefront actualizada.');
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al guardar configuracion');
        } finally {
            setSaving(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Configuracion visual storefront" />
            <div className="mx-auto max-w-6xl p-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Configuracion editable del storefront</CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Plantilla principal = <strong>Megastore</strong> (layout Ecom Home 4). Los campos de Home alimentan titulos de seccion; banners usan claves como <code>hero_main</code>, <code>promo_rail_1..4</code>, <code>promo_primary</code>.
                        </p>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div className="space-y-4">
                            <SectionTitle title="Plantilla" description="Megastore es el layout principal (Ecom Home 4). Otras plantillas reutilizan el mismo CMS con otro shell." />
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {STOREFRONT_TEMPLATES.map((template) => {
                                    const selected = form.template_key === template.key;

                                    return (
                                        <button
                                            key={template.key}
                                            type="button"
                                            disabled={loading}
                                            onClick={() => setForm((current) => ({ ...current, template_key: template.key }))}
                                            className={`overflow-hidden rounded-xl border text-left transition ${selected ? 'border-slate-950 ring-2 ring-slate-950' : 'border-slate-200 bg-white hover:border-slate-400'}`}
                                        >
                                            <div
                                                className="flex h-16 items-end justify-between px-4 py-3"
                                                style={{ background: `linear-gradient(135deg, ${template.preview.bg}, ${template.preview.accent}33)` }}
                                            >
                                                <span className="rounded-md px-2 py-1 text-xs font-semibold" style={{ background: template.preview.accent, color: template.preview.bg === '#0b0b0d' || template.preview.bg === '#020617' ? '#fff' : template.preview.text }}>
                                                    {template.name}
                                                </span>
                                                <span className="size-6 rounded-full border border-white/40" style={{ background: template.preview.accent }} />
                                            </div>
                                            <div className="space-y-2 p-4">
                                                <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">{template.useCase}</p>
                                                <p className="text-sm text-slate-600">{template.description}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                            <SectionTitle title="Identidad de tienda" description="Nombre, descripcion y acentos CSS (--storefront-accent / soft). Defaults Megastore/tecnologia: #fd9636 y #5bc694." />
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="accent_color">Color principal (botones / CTA)</Label>
                                    <Input id="accent_color" value={form.accent_color} onChange={(event) => setForm((current) => ({ ...current, accent_color: event.target.value }))} disabled={loading} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="accent_color_soft">Color secundario (acentos suaves)</Label>
                                    <Input id="accent_color_soft" value={form.accent_color_soft} onChange={(event) => setForm((current) => ({ ...current, accent_color_soft: event.target.value }))} disabled={loading} />
                                </div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="store_name">Nombre visible</Label>
                                    <Input id="store_name" value={form.store_name} onChange={(event) => setForm((current) => ({ ...current, store_name: event.target.value }))} disabled={loading} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="store_tagline">Tagline</Label>
                                    <Input id="store_tagline" value={form.store_tagline} onChange={(event) => setForm((current) => ({ ...current, store_tagline: event.target.value }))} disabled={loading} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="store_description">Descripcion</Label>
                                <Textarea id="store_description" rows={3} value={form.store_description} onChange={(event) => setForm((current) => ({ ...current, store_description: event.target.value }))} disabled={loading} />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <SectionTitle title="Header y topbar" description="Topbar Megastore: mensaje central + hasta 3 links (ej. Sucursales, Ofertas, Mi cuenta). Policies del hero se editan mas abajo." />
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="topbar_message">Mensaje topbar (franja navy)</Label>
                                    <Input id="topbar_message" value={form.topbar_message} onChange={(event) => setForm((current) => ({ ...current, topbar_message: event.target.value }))} disabled={loading} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="hero_search_placeholder">Placeholder del buscador (header)</Label>
                                    <Input id="hero_search_placeholder" value={form.hero_search_placeholder} onChange={(event) => setForm((current) => ({ ...current, hero_search_placeholder: event.target.value }))} disabled={loading} />
                                </div>
                            </div>
                            <ArraySection
                                title="Links de topbar"
                                description="Enlaces cortos a la izquierda de la franja superior Megastore."
                                onAdd={() => setForm((current) => ({ ...current, topbar_links: [...current.topbar_links, { label: '', url: '' }] }))}
                            >
                                {form.topbar_links.map((item, index) => (
                                    <div key={`topbar-${index}`} className="grid gap-3 rounded-lg border border-slate-200 p-3 md:grid-cols-[1fr_1fr_auto]">
                                        <Input value={item.label} onChange={(event) => setForm((current) => ({ ...current, topbar_links: current.topbar_links.map((entry, entryIndex) => entryIndex === index ? { ...entry, label: event.target.value } : entry) }))} placeholder="Etiqueta" disabled={loading} />
                                        <Input value={item.url} onChange={(event) => setForm((current) => ({ ...current, topbar_links: current.topbar_links.map((entry, entryIndex) => entryIndex === index ? { ...entry, url: event.target.value } : entry) }))} placeholder="/tienda/..." disabled={loading} />
                                        <Button type="button" variant="ghost" onClick={() => setForm((current) => ({ ...current, topbar_links: current.topbar_links.filter((_, entryIndex) => entryIndex !== index) }))}>
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                ))}
                            </ArraySection>
                        </div>

                        <div className="space-y-4">
                            <SectionTitle title="Home (Megastore)" description="Titulos de secciones del layout Ecom Home 4: categorias, productos populares y marcas. Los banners (hero/promo/rail) se editan en Storefront → Banners." />
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="home_categories_title">Titulo bloque categorias</Label>
                                    <Input id="home_categories_title" value={form.home_categories_title} onChange={(event) => setForm((current) => ({ ...current, home_categories_title: event.target.value }))} disabled={loading} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="home_categories_subtitle">Subtitulo bloque categorias</Label>
                                    <Input id="home_categories_subtitle" value={form.home_categories_subtitle} onChange={(event) => setForm((current) => ({ ...current, home_categories_subtitle: event.target.value }))} disabled={loading} />
                                </div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="home_brands_title">Titulo carrusel marcas</Label>
                                    <Input id="home_brands_title" value={form.home_brands_title} onChange={(event) => setForm((current) => ({ ...current, home_brands_title: event.target.value }))} disabled={loading} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="home_brands_subtitle">Subtitulo carrusel marcas</Label>
                                    <Input id="home_brands_subtitle" value={form.home_brands_subtitle} onChange={(event) => setForm((current) => ({ ...current, home_brands_subtitle: event.target.value }))} disabled={loading} />
                                </div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="home_featured_title">Titulo productos populares</Label>
                                    <Input id="home_featured_title" value={form.home_featured_title} onChange={(event) => setForm((current) => ({ ...current, home_featured_title: event.target.value }))} disabled={loading} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="home_featured_subtitle">Subtitulo productos populares</Label>
                                    <Input id="home_featured_subtitle" value={form.home_featured_subtitle} onChange={(event) => setForm((current) => ({ ...current, home_featured_subtitle: event.target.value }))} disabled={loading} />
                                </div>
                            </div>
                            <ArraySection
                                title="Cards comerciales del home"
                                description="Define las tarjetas destacadas y su fuente de productos."
                                onAdd={() => setForm((current) => ({ ...current, home_featured_cards: [...current.home_featured_cards, { title: '', eyebrow: '', description: '', cta_label: '', cta_url: '', product_source: 'featured' }] }))}
                            >
                                {form.home_featured_cards.map((item, index) => (
                                    <div key={`home-card-${index}`} className="space-y-3 rounded-lg border border-slate-200 p-4">
                                        <div className="grid gap-3 md:grid-cols-2">
                                            <Input value={item.title} onChange={(event) => setForm((current) => ({ ...current, home_featured_cards: current.home_featured_cards.map((entry, entryIndex) => entryIndex === index ? { ...entry, title: event.target.value } : entry) }))} placeholder="Titulo" disabled={loading} />
                                            <Input value={item.eyebrow} onChange={(event) => setForm((current) => ({ ...current, home_featured_cards: current.home_featured_cards.map((entry, entryIndex) => entryIndex === index ? { ...entry, eyebrow: event.target.value } : entry) }))} placeholder="Eyebrow" disabled={loading} />
                                        </div>
                                        <Textarea value={item.description} onChange={(event) => setForm((current) => ({ ...current, home_featured_cards: current.home_featured_cards.map((entry, entryIndex) => entryIndex === index ? { ...entry, description: event.target.value } : entry) }))} rows={3} placeholder="Descripcion" disabled={loading} />
                                        <div className="grid gap-3 md:grid-cols-3">
                                            <Input value={item.cta_label} onChange={(event) => setForm((current) => ({ ...current, home_featured_cards: current.home_featured_cards.map((entry, entryIndex) => entryIndex === index ? { ...entry, cta_label: event.target.value } : entry) }))} placeholder="Texto CTA" disabled={loading} />
                                            <Input value={item.cta_url} onChange={(event) => setForm((current) => ({ ...current, home_featured_cards: current.home_featured_cards.map((entry, entryIndex) => entryIndex === index ? { ...entry, cta_url: event.target.value } : entry) }))} placeholder="/tienda/catalogo" disabled={loading} />
                                            <select className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm" value={item.product_source} onChange={(event) => setForm((current) => ({ ...current, home_featured_cards: current.home_featured_cards.map((entry, entryIndex) => entryIndex === index ? { ...entry, product_source: event.target.value } : entry) }))} disabled={loading}>
                                                {PRODUCT_SOURCE_OPTIONS.map((option) => (
                                                    <option key={option.value} value={option.value}>{option.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="flex justify-end">
                                            <Button type="button" variant="ghost" onClick={() => setForm((current) => ({ ...current, home_featured_cards: current.home_featured_cards.filter((_, entryIndex) => entryIndex !== index) }))}>
                                                <Trash2 className="mr-2 size-4" />
                                                Quitar card
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </ArraySection>
                        </div>

                        <div className="space-y-4">
                            <SectionTitle title="Beneficios, redes y pagos" description="Policies = bullets del hero Megastore. Badges de pago aparecen en newsletter y footer. La franja de benefits editables se gestiona en Feature Groups (benefits_strip)." />
                            <ArraySection
                                title="Politicas del hero"
                                description="Hasta 3 items se muestran como lista bajo el titulo del carrusel principal."
                                onAdd={() => setForm((current) => ({ ...current, store_policies: [...current.store_policies, { label: '', value: '' }] }))}
                            >
                                {form.store_policies.map((item, index) => (
                                    <div key={`policy-${index}`} className="grid gap-3 rounded-lg border border-slate-200 p-3 md:grid-cols-[1fr_1fr_auto]">
                                        <Input value={item.label} onChange={(event) => setForm((current) => ({ ...current, store_policies: current.store_policies.map((entry, entryIndex) => entryIndex === index ? { ...entry, label: event.target.value } : entry) }))} placeholder="Titulo" disabled={loading} />
                                        <Input value={item.value} onChange={(event) => setForm((current) => ({ ...current, store_policies: current.store_policies.map((entry, entryIndex) => entryIndex === index ? { ...entry, value: event.target.value } : entry) }))} placeholder="Detalle" disabled={loading} />
                                        <Button type="button" variant="ghost" onClick={() => setForm((current) => ({ ...current, store_policies: current.store_policies.filter((_, entryIndex) => entryIndex !== index) }))}>
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                ))}
                            </ArraySection>
                            <ArraySection
                                title="Redes sociales"
                                onAdd={() => setForm((current) => ({ ...current, social_links: [...current.social_links, { label: '', url: '' }] }))}
                            >
                                {form.social_links.map((item, index) => (
                                    <div key={`social-${index}`} className="grid gap-3 rounded-lg border border-slate-200 p-3 md:grid-cols-[1fr_1fr_auto]">
                                        <Input value={item.label} onChange={(event) => setForm((current) => ({ ...current, social_links: current.social_links.map((entry, entryIndex) => entryIndex === index ? { ...entry, label: event.target.value } : entry) }))} placeholder="Red social" disabled={loading} />
                                        <Input value={item.url} onChange={(event) => setForm((current) => ({ ...current, social_links: current.social_links.map((entry, entryIndex) => entryIndex === index ? { ...entry, url: event.target.value } : entry) }))} placeholder="https://..." disabled={loading} />
                                        <Button type="button" variant="ghost" onClick={() => setForm((current) => ({ ...current, social_links: current.social_links.filter((_, entryIndex) => entryIndex !== index) }))}>
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                ))}
                            </ArraySection>
                            <ArraySection
                                title="Badges de pago"
                                description="Visibles en bloque newsletter y footer Megastore (Visa, Yape, Financiamiento, etc.)."
                                onAdd={() => setForm((current) => ({ ...current, payment_badges: [...current.payment_badges, { label: '' }] }))}
                            >
                                {form.payment_badges.map((item, index) => (
                                    <div key={`badge-${index}`} className="grid gap-3 rounded-lg border border-slate-200 p-3 md:grid-cols-[1fr_auto]">
                                        <Input value={item.label} onChange={(event) => setForm((current) => ({ ...current, payment_badges: current.payment_badges.map((entry, entryIndex) => entryIndex === index ? { ...entry, label: event.target.value } : entry) }))} placeholder="Mercado Pago" disabled={loading} />
                                        <Button type="button" variant="ghost" onClick={() => setForm((current) => ({ ...current, payment_badges: current.payment_badges.filter((_, entryIndex) => entryIndex !== index) }))}>
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                ))}
                            </ArraySection>
                        </div>

                        <div className="space-y-4">
                            <SectionTitle title="Footer y newsletter" description="Newsletter = bloque navy al final del home Megastore. Texto legal = pie inferior." />
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="newsletter_title">Titulo newsletter</Label>
                                    <Input id="newsletter_title" value={form.newsletter_title} onChange={(event) => setForm((current) => ({ ...current, newsletter_title: event.target.value }))} disabled={loading} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="newsletter_description">Descripcion newsletter</Label>
                                    <Input id="newsletter_description" value={form.newsletter_description} onChange={(event) => setForm((current) => ({ ...current, newsletter_description: event.target.value }))} disabled={loading} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="footer_legal">Texto legal</Label>
                                <Textarea id="footer_legal" rows={3} value={form.footer_legal} onChange={(event) => setForm((current) => ({ ...current, footer_legal: event.target.value }))} disabled={loading} />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Button onClick={submit} disabled={saving || loading}>
                                Guardar configuracion
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
