import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, ChevronLeft, ChevronRight, Cloud, Headset, Monitor, Package2, Server, Shield } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '@/storefront/components/product-card';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type {
    StorefrontBanner,
    StorefrontBranchOption,
    StorefrontBrand,
    StorefrontCategory,
    StorefrontCategoryFloor,
    StorefrontFeatureItem,
    StorefrontPageProps,
    StorefrontProduct,
    StorefrontStoreInfo,
    StorefrontVisualSettings,
} from '@/storefront/types';

type HomeProps = {
    store: StorefrontStoreInfo;
    filters: { search: string; category: string; brand: string };
    navigationCategories: StorefrontCategory[];
    quickCategories: StorefrontCategory[];
    heroBanners: StorefrontBanner[];
    promoBanners: StorefrontBanner[];
    featuredBrands: StorefrontBrand[];
    categoryFloors: StorefrontCategoryFloor[];
    benefitItems?: StorefrontFeatureItem[];
    branches: StorefrontBranchOption[];
    settings: StorefrontVisualSettings;
    featuredProducts: StorefrontProduct[];
    latestProducts: StorefrontProduct[];
    saleProducts: StorefrontProduct[];
};

const BENEFIT_ICONS = [Server, Monitor, Headset, Shield];
const SERVICE_ICONS = [Server, Monitor, Cloud, Headset];

function HeroCarousel({
    banners,
    policies,
}: {
    banners: StorefrontBanner[];
    policies: Array<{ label: string; value: string }>;
}) {
    const slides = banners.length > 0 ? banners : [null];
    const [index, setIndex] = useState(0);
    const current = slides[index] ?? null;

    useEffect(() => {
        if (slides.length < 2) return;
        const timer = window.setInterval(() => setIndex((value) => (value + 1) % slides.length), 5500);
        return () => window.clearInterval(timer);
    }, [slides.length]);

    const trust = policies.length > 0
        ? policies.slice(0, 3).map((item) => `${item.label}. ${item.value}`)
        : ['Servidores y workstations', 'Implementacion y soporte', 'Garantia de fabricante'];

    return (
        <div className="sf-banner-big" style={current?.image ? { backgroundImage: `url(${current.image})` } : undefined}>
            {!current?.image ? <div className="absolute inset-0 bg-[linear-gradient(120deg,#b8f2ff_0%,#e8f4ff_55%,#ffe8a3_100%)]" /> : null}
            <div className="relative z-10">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--ecom-brand-3)]">{current?.badge || 'Tecnologia'}</p>
                <h1>
                    {(current?.title || 'Servidores y workstations').split(' ').map((word, i) => (
                        <span key={`${word}-${i}`} className="block">
                            {word}
                        </span>
                    ))}
                </h1>
                <ul className="sf-list-disc">
                    {trust.map((line) => (
                        <li key={line}>{line}</li>
                    ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link href={current?.cta_url || '/tienda/catalogo'} className="sf-btn-navy">
                        {current?.cta_label || 'Ver equipos'}
                    </Link>
                    <Link href="/tienda/ofertas" className="text-sm font-medium text-[var(--ecom-brand-3)] underline underline-offset-4">
                        Ver ofertas
                    </Link>
                </div>
            </div>
            {slides.length > 1 ? (
                <>
                    <button type="button" aria-label="Anterior" className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow" onClick={() => setIndex((value) => (value - 1 + slides.length) % slides.length)}>
                        <ChevronLeft className="size-4" />
                    </button>
                    <button type="button" aria-label="Siguiente" className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow" onClick={() => setIndex((value) => (value + 1) % slides.length)}>
                        <ChevronRight className="size-4" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
                        {slides.map((_, i) => (
                            <button key={i} type="button" aria-label={`Slide ${i + 1}`} onClick={() => setIndex(i)} className={`h-2 w-2 rounded-full ${i === index ? 'bg-[var(--ecom-brand-2)]' : 'bg-white/70'}`} />
                        ))}
                    </div>
                </>
            ) : null}
        </div>
    );
}

function SoftBanner({ banner, tone = 'blue' }: { banner?: StorefrontBanner | null; tone?: 'blue' | 'pink' | 'yellow' | 'navy' }) {
    const tones = {
        blue: 'bg-[#e8f3ff]',
        pink: 'bg-[#ffe8f0]',
        yellow: 'bg-[#fff4cc]',
        navy: 'bg-[#0e224d] text-white',
    };

    if (!banner) {
        return <div className={`min-h-[190px] rounded ${tones[tone]}`} />;
    }

    return (
        <Link href={banner.cta_url || '/tienda/catalogo'} className={`sf-lift group relative flex min-h-[190px] overflow-hidden rounded ${tones[tone]}`}>
            {banner.image ? <img src={banner.image} alt="" className="absolute right-0 top-0 h-full w-[55%] object-cover object-left opacity-90 transition duration-500 group-hover:scale-105" /> : null}
            <div className="relative z-10 flex max-w-[55%] flex-col justify-center p-5">
                {banner.badge ? <p className="text-xs font-bold uppercase tracking-[0.16em] opacity-70">{banner.badge}</p> : null}
                <p className="mt-1 text-lg font-bold leading-snug">{banner.title || 'Promo'}</p>
                {banner.description ? <p className="mt-2 line-clamp-2 text-xs leading-5 opacity-80">{banner.description}</p> : null}
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide">
                    {banner.cta_label || 'Ver mas'} <ArrowRight className="size-3" />
                </span>
            </div>
        </Link>
    );
}

export default function StorefrontHome({
    store,
    navigationCategories,
    quickCategories,
    heroBanners,
    promoBanners,
    featuredBrands,
    categoryFloors,
    benefitItems: benefitItemsProp,
    branches,
    settings,
    featuredProducts,
    latestProducts,
    saleProducts,
}: HomeProps) {
    const Shell = useStorefrontShell();
    const { props: pageProps } = usePage<StorefrontPageProps>();
    const benefits = benefitItemsProp ?? pageProps.benefitItems ?? [];
    const cats = navigationCategories?.length ? navigationCategories : quickCategories ?? [];
    const heroes = heroBanners ?? [];
    const promos = promoBanners ?? [];
    const brands = featuredBrands ?? [];
    const floors = categoryFloors ?? [];
    const featured = featuredProducts ?? [];
    const latest = latestProducts ?? [];
    const sale = saleProducts ?? [];
    const policies = settings.store_policies ?? [];
    const paymentBadges = settings.payment_badges ?? [];
    const [tab, setTab] = useState<'featured' | 'sale' | 'latest'>('featured');
    const tabProducts = useMemo(() => ({ featured, sale, latest })[tab], [featured, sale, latest, tab]);
    const brandRail = brands.length > 0 ? [...brands, ...brands] : [];
    const midTop = heroes.find((b) => b.section_key === 'hero_secondary_left') ?? promos.find((b) => b.section_key === 'promo_secondary');
    const midBottom = heroes.find((b) => b.section_key === 'hero_secondary_right') ?? featured[0];
    const railKeys = ['promo_rail_1', 'promo_rail_2', 'promo_rail_3', 'promo_rail_4'];
    const slimPromos = railKeys.map((key, index) => promos.find((b) => b.section_key === key) ?? promos.filter((b) => b.section_key?.startsWith('promo_rail'))[index] ?? null);
    const hasRail = slimPromos.some(Boolean);
    const slimDisplay = hasRail ? slimPromos : [null, null, null, null];
    const campaignPrimary = promos.find((b) => b.section_key === 'promo_primary')
        ?? promos.find((b) => !b.section_key?.startsWith('promo_rail') && b.section_key !== 'promo_secondary' && b.section_key !== 'hero_side_promo');
    const slimColors = ['#f5c518', '#2f80ed', '#0e224d', '#fd9636'];
    const slimFallbacks = [
        { badge: 'Rack', title: 'Servidores' },
        { badge: 'Desk', title: 'Workstations' },
        { badge: 'Cloud', title: 'Implementacion' },
        { badge: 'SLA', title: 'Soporte' },
    ];
    const serviceCards = (settings.home_featured_cards ?? []).filter((card) => card.title?.trim());
    const services = serviceCards.length > 0
        ? serviceCards
        : [
            { title: 'Servidores', eyebrow: 'Infraestructura', description: 'Rack, torre y almacenamiento para cargas de produccion.', cta_label: 'Ver catalogo', cta_url: '/tienda/catalogo' },
            { title: 'Workstations', eyebrow: 'Puestos de trabajo', description: 'Estaciones para diseno, ingenieria y desarrollo.', cta_label: 'Ver equipos', cta_url: '/tienda/catalogo' },
            { title: 'Servicios', eyebrow: 'Implementacion', description: 'Despliegue, soporte y garantia sobre tu infraestructura.', cta_label: 'Ver ofertas', cta_url: '/tienda/ofertas' },
        ];
    const trending = [...sale, ...latest].filter((item, index, arr) => arr.findIndex((p) => p.id === item.id) === index).slice(0, 8);
    const bestSeller = sale.slice(0, 6);

    return (
        <Shell title="Tienda" store={store} branches={branches ?? []}>
            <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
                <HeroCarousel banners={heroes.filter((b) => !b.section_key?.includes('secondary'))} policies={policies} />
                <div className="grid gap-4 md:grid-cols-[1.4fr_0.9fr]">
                    <div className="grid gap-4">
                        <Link href={midTop?.cta_url || '/tienda/catalogo'} className="sf-banner-soft group">
                            {midTop?.image ? (
                                <img src={midTop.image} alt="" className="absolute right-0 top-0 h-full w-[48%] object-cover opacity-90 transition duration-500 group-hover:scale-105" />
                            ) : null}
                            <div className="relative z-10 max-w-[55%]">
                                <h3>{midTop?.title || 'Workstations'}</h3>
                                <p className="text-base text-[var(--ecom-brand-3)]">{midTop?.description || 'Estaciones para diseno, CAD y desarrollo'}</p>
                                <span className="mt-3 inline-flex text-sm font-bold text-[var(--ecom-brand-2)]">
                                    {midTop?.cta_label || 'Ver mas'} →
                                </span>
                            </div>
                        </Link>
                        <Link
                            href={typeof midBottom === 'object' && midBottom && 'slug' in midBottom
                                ? `/tienda/productos/${(midBottom as StorefrontProduct).slug}`
                                : ((midBottom as StorefrontBanner | null)?.cta_url || '/tienda/catalogo')}
                            className="sf-banner-product group"
                        >
                            {typeof midBottom === 'object' && midBottom && 'image' in midBottom && midBottom.image ? (
                                <img src={midBottom.image!} alt="" className="absolute right-0 bottom-0 h-[85%] w-[48%] object-contain p-2 transition duration-500 group-hover:scale-105" />
                            ) : null}
                            <div className="relative z-10 max-w-[55%]">
                                <span className="text-sm text-[var(--ecom-brand-3)]">
                                    {typeof midBottom === 'object' && midBottom && 'price' in midBottom
                                        ? ((midBottom as StorefrontProduct).category?.name || 'Destacado')
                                        : ((midBottom as StorefrontBanner | null)?.badge || 'Destacado')}
                                </span>
                                <h4 className="mt-1 text-[32px] font-bold leading-9 text-[var(--ecom-navy)]">
                                    {typeof midBottom === 'object' && midBottom && 'name' in midBottom
                                        ? (midBottom as StorefrontProduct).name
                                        : ((midBottom as StorefrontBanner | null)?.title || 'Servidor rack')}
                                </h4>
                                <p className="mt-2 text-sm font-semibold uppercase text-[var(--ecom-brand-1)]">
                                    {(midBottom as StorefrontBanner | null)?.description || 'Listo para datacenter'}
                                </p>
                                <span className="sf-btn-brand-2 mt-6 inline-flex">
                                    {(midBottom as StorefrontBanner | null)?.cta_label || 'Ver ahora'}
                                </span>
                            </div>
                        </Link>
                    </div>
                    <div className="sf-promo-rail">
                        {slimDisplay.map((banner, index) => (
                            <Link
                                key={banner?.id ?? index}
                                href={banner?.cta_url || '/tienda/ofertas'}
                                style={{ background: slimColors[index % slimColors.length] }}
                                className="relative flex items-end overflow-hidden p-3 text-white"
                            >
                                {banner?.image ? (
                                    <img src={banner.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
                                ) : null}
                                <div className="relative z-10">
                                    <p className="text-[10px] font-bold uppercase tracking-wide opacity-90">{banner?.badge || slimFallbacks[index % slimFallbacks.length].badge}</p>
                                    <p className="text-sm font-bold leading-snug">{banner?.title || slimFallbacks[index % slimFallbacks.length].title}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {benefits.length > 0 ? (
                <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {benefits.slice(0, 4).map((item, index) => {
                        const Icon = BENEFIT_ICONS[index % BENEFIT_ICONS.length];
                        const content = (
                            <>
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--storefront-accent)]/10 text-[var(--storefront-accent)]">
                                    <Icon className="size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[var(--ecom-navy)]">{item.title}</p>
                                    {item.description ? <p className="mt-0.5 text-xs text-[var(--ecom-brand-3)]">{item.description}</p> : null}
                                </div>
                            </>
                        );

                        return item.url ? (
                            <Link key={item.id} href={item.url} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-[var(--storefront-accent)]">
                                {content}
                            </Link>
                        ) : (
                            <div key={item.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                                {content}
                            </div>
                        );
                    })}
                </section>
            ) : null}

            <section id="servicios" className="mt-8 scroll-mt-28">
                <div className="mb-5 flex items-end justify-between">
                    <div>
                        <h2 className="sf-section-title">Servicios tecnologicos</h2>
                        <p className="mt-1 text-sm text-[var(--ecom-brand-3)]">Implementacion, soporte y equipos listos para produccion.</p>
                    </div>
                    <Link href="/tienda/catalogo" className="text-sm font-bold text-[var(--storefront-accent)]">
                        Ver catalogo
                    </Link>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    {services.slice(0, 3).map((card, index) => {
                        const Icon = SERVICE_ICONS[index % SERVICE_ICONS.length];

                        return (
                            <article key={`${card.title}-${index}`} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--ecom-navy)] text-white">
                                    <Icon className="size-5" />
                                </div>
                                {card.eyebrow ? <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[var(--storefront-accent)]">{card.eyebrow}</p> : null}
                                <h3 className="mt-1 text-xl font-black text-[var(--ecom-navy)]">{card.title}</h3>
                                {card.description ? <p className="mt-2 flex-1 text-sm leading-6 text-[var(--ecom-brand-3)]">{card.description}</p> : null}
                                <Link href={card.cta_url || '/tienda/catalogo'} className="mt-4 inline-flex text-sm font-bold text-[var(--ecom-brand-2)]">
                                    {card.cta_label || 'Ver mas'} →
                                </Link>
                            </article>
                        );
                    })}
                </div>
            </section>

            <section className="mt-8">
                <div className="mb-5 flex items-end justify-between">
                    <div>
                        <h2 className="sf-section-title">{settings.home_categories_title || 'Equipos por linea'}</h2>
                        {settings.home_categories_subtitle ? (
                            <p className="mt-1 text-sm text-[var(--ecom-brand-3)]">{settings.home_categories_subtitle}</p>
                        ) : null}
                    </div>
                    <Link href="/tienda/catalogo" className="text-sm font-bold text-[var(--storefront-accent)]">
                        Ver todo
                    </Link>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cats.slice(0, 4).map((category) => (
                        <article key={category.id} className="sf-lift overflow-hidden rounded-2xl border border-slate-200 bg-white">
                            <Link href={`/tienda/catalogo?category=${category.slug}`} className="sf-img-zoom block aspect-[16/10] bg-slate-100">
                                {category.image ? (
                                    <img src={category.image} alt={category.name} className="h-full w-full object-cover" loading="lazy" />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-slate-300">
                                        <Package2 className="size-10" />
                                    </div>
                                )}
                            </Link>
                            <div className="p-4">
                                <h3 className="text-lg font-black text-[var(--ecom-ink,#253d4e)]">{category.name}</h3>
                                <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                                    {(category.children ?? []).slice(0, 4).map((child) => (
                                        <li key={child.id}>
                                            <Link href={`/tienda/catalogo?category=${child.slug}`} className="hover:text-[var(--storefront-accent)]">
                                                {child.name}
                                            </Link>
                                        </li>
                                    ))}
                                    {(category.children ?? []).length === 0 ? (
                                        <li className="text-slate-400">{category.products_count} productos</li>
                                    ) : null}
                                </ul>
                                <Link href={`/tienda/catalogo?category=${category.slug}`} className="mt-4 inline-flex rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-700 hover:border-[var(--storefront-accent)] hover:text-[var(--storefront-accent)]">
                                    Ver todo
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="mt-8">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--ecom-border)] pb-4">
                    <div>
                        <h2 className="sf-section-title">{settings.home_featured_title || 'Equipos destacados'}</h2>
                        {settings.home_featured_subtitle ? (
                            <p className="mt-1 text-sm text-[var(--ecom-brand-3)]">{settings.home_featured_subtitle}</p>
                        ) : null}
                    </div>
                    <div className="flex flex-wrap gap-1">
                        {(
                            [
                                { key: 'featured', label: 'Destacados' },
                                { key: 'sale', label: 'Mas vendidos' },
                                { key: 'latest', label: 'Nuevos' },
                            ] as const
                        ).map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => setTab(item.key)}
                                className={`rounded px-4 py-2 text-sm font-semibold transition ${tab === item.key ? 'bg-[var(--ecom-navy)] text-white' : 'text-[var(--ecom-brand-3)] hover:text-[var(--ecom-brand-2)]'}`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {tabProducts.slice(0, 8).map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>

            {brandRail.length > 0 ? (
                <section className="mt-8">
                    <div className="mb-4 flex items-end justify-between">
                        <div>
                            <h2 className="text-2xl font-black text-[var(--ecom-ink,#253d4e)]">{settings.home_brands_title || 'Marcas destacadas'}</h2>
                            {settings.home_brands_subtitle ? (
                                <p className="mt-1 text-sm text-[var(--ecom-brand-3)]">{settings.home_brands_subtitle}</p>
                            ) : null}
                        </div>
                        <Link href="/tienda/marcas" className="text-sm font-bold text-[var(--storefront-accent)]">
                            Ver todas
                        </Link>
                    </div>
                    <style>{`
                        @keyframes storefront-brand-marquee {
                            from { transform: translateX(0); }
                            to { transform: translateX(-50%); }
                        }
                    `}</style>
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white py-4">
                        <div className="flex min-w-max items-center gap-4 px-4 [animation:storefront-brand-marquee_28s_linear_infinite] hover:[animation-play-state:paused]">
                            {brandRail.map((brand, index) => (
                                <Link key={`${brand.id}-${index}`} href={`/tienda/marcas/${brand.slug}`} className="flex min-h-[84px] min-w-[170px] items-center justify-center rounded-xl border border-slate-100 bg-slate-50 px-6 py-3 hover:border-[var(--storefront-accent)]">
                                    {brand.logo ? <img src={brand.logo} alt={brand.name} className="max-h-10 w-auto object-contain" /> : <span className="text-sm font-bold uppercase">{brand.name}</span>}
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            ) : null}

            {campaignPrimary ? (
                <section className="mt-8 overflow-hidden rounded-2xl border-2 border-[var(--storefront-accent)] bg-[#2f80ed] text-white">
                    <div className="grid gap-4 p-6 md:grid-cols-[1.2fr_0.8fr] md:items-center md:p-8">
                        <div>
                            <span className="inline-flex rounded-full bg-[#f5c518] px-3 py-1 text-xs font-black uppercase tracking-wide text-slate-900">
                                {campaignPrimary.badge || 'Campana'}
                            </span>
                            <h2 className="mt-3 text-3xl font-black uppercase md:text-4xl">{campaignPrimary.title || 'Infraestructura en oferta'}</h2>
                            <p className="mt-3 max-w-xl text-sm text-white/90">{campaignPrimary.description || settings.store_description}</p>
                            <Link href={campaignPrimary.cta_url || '/tienda/ofertas'} className="sf-btn-press mt-5 inline-flex rounded-lg bg-[var(--ecom-navy,#0e224d)] px-5 py-3 text-sm font-bold">
                                {campaignPrimary.cta_label || 'Ver ofertas'}
                            </Link>
                        </div>
                        {campaignPrimary.image ? <img src={campaignPrimary.image} alt="" className="mx-auto max-h-48 object-contain" /> : null}
                    </div>
                </section>
            ) : null}

            <section className="mt-8 grid gap-6 xl:grid-cols-[1fr_280px]">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 md:p-5">
                    <h2 className="mb-4 text-2xl font-black text-[var(--ecom-ink,#253d4e)]">Tendencias</h2>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {trending.slice(0, 6).map((product) => (
                            <ProductCard key={product.id} product={product} compact />
                        ))}
                    </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h2 className="mb-4 text-lg font-black text-[var(--ecom-ink,#253d4e)]">Mas vendidos</h2>
                    <div className="space-y-3">
                        {bestSeller.map((product) => (
                            <Link key={product.id} href={`/tienda/productos/${product.slug}`} className="flex gap-3 rounded-xl p-2 hover:bg-slate-50">
                                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f7f8fa]">
                                    {product.image ? <img src={product.image} alt="" className="h-full w-full object-contain p-1" /> : null}
                                </div>
                                <div className="min-w-0">
                                    <p className="line-clamp-2 text-sm font-bold text-[var(--ecom-ink,#253d4e)]">{product.name}</p>
                                    <p className="mt-1 text-sm font-black text-[var(--storefront-accent)]">
                                        {new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(product.sale_price ?? product.price)}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mt-8 space-y-6">
                {floors.map((floor) => (
                    <div key={floor.id} className="rounded-2xl border border-slate-200 bg-white p-4 md:p-5">
                        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 pb-4">
                            <h2 className="text-2xl font-black text-[var(--ecom-ink,#253d4e)]">{floor.title}</h2>
                            <div className="flex flex-wrap gap-3">
                                {floor.category.children?.slice(0, 5).map((child) => (
                                    <Link key={child.id} href={`/tienda/catalogo?category=${child.slug}`} className="text-sm font-medium text-slate-500 hover:text-[var(--storefront-accent)]">
                                        {child.name}
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <div className="grid gap-4 xl:grid-cols-[240px_1fr]">
                            {floor.banner ? <SoftBanner banner={floor.banner} tone="yellow" /> : <div className="rounded-2xl bg-slate-100" />}
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {floor.products.map((product) => (
                                    <ProductCard key={product.id} product={product} compact />
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </section>

            {(branches ?? []).length > 0 ? (
                <section id="sucursales" className="mt-8 scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="sf-section-title">Sucursales y entrega</h2>
                    <p className="mt-1 text-sm text-[var(--ecom-brand-3)]">Retiro de servidores, workstations y coordinacion de implementacion.</p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {(branches ?? []).map((branch) => (
                            <div key={branch.id} className="rounded-xl bg-slate-50 p-4">
                                <p className="text-sm font-bold text-[var(--ecom-navy)]">{branch.name}</p>
                                {branch.address ? <p className="mt-1 text-xs text-[var(--ecom-brand-3)]">{branch.address}</p> : null}
                            </div>
                        ))}
                    </div>
                </section>
            ) : (
                <div id="sucursales" />
            )}

            <section className="mt-8 overflow-hidden rounded-2xl bg-[var(--ecom-navy,#0e224d)] p-6 text-white md:p-8">
                <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-center">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/60">Newsletter</p>
                        <h2 className="mt-2 text-2xl font-black md:text-3xl">{settings.newsletter_title || 'Novedades de infraestructura y soporte'}</h2>
                        <p className="mt-3 text-sm text-white/75">{settings.newsletter_description || 'Servidores, workstations y servicios tecnologicos en tu correo.'}</p>
                        {paymentBadges.length > 0 ? (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {paymentBadges.map((badge) => (
                                    <span key={badge.label} className="rounded-full border border-white/25 px-3 py-1 text-xs font-semibold text-white/90">
                                        {badge.label}
                                    </span>
                                ))}
                            </div>
                        ) : null}
                    </div>
                    <form
                        className="flex overflow-hidden rounded-full bg-white p-1"
                        onSubmit={(event) => {
                            event.preventDefault();
                        }}
                    >
                        <input type="email" required placeholder="Tu correo" className="min-w-0 flex-1 px-4 text-sm text-slate-800 outline-none" />
                        <button type="submit" className="sf-btn-press rounded-full bg-[var(--storefront-accent)] px-5 py-3 text-sm font-bold text-white">
                            Suscribirme
                        </button>
                    </form>
                </div>
            </section>
        </Shell>
    );
}
