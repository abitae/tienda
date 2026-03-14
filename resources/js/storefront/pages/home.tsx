import { Link, router } from '@inertiajs/react';
import { ArrowRight, Flame, MonitorSmartphone, Package2, Shirt, Smartphone, Speaker, Tv } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProductCard } from '@/storefront/components/product-card';
import { StorefrontShell } from '@/storefront/components/storefront-shell';
import type {
    StorefrontBanner,
    StorefrontBranchOption,
    StorefrontBrand,
    StorefrontCategory,
    StorefrontCategoryFloor,
    StorefrontProduct,
    StorefrontStoreInfo,
    StorefrontVisualSettings,
} from '@/storefront/types';

type HomeProps = {
    store: StorefrontStoreInfo;
    filters: {
        search: string;
        category: string;
        brand: string;
    };
    navigationCategories: StorefrontCategory[];
    quickCategories: StorefrontCategory[];
    heroBanners: StorefrontBanner[];
    promoBanners: StorefrontBanner[];
    featuredBrands: StorefrontBrand[];
    categoryFloors: StorefrontCategoryFloor[];
    branches: StorefrontBranchOption[];
    settings: StorefrontVisualSettings;
    featuredProducts: StorefrontProduct[];
    latestProducts: StorefrontProduct[];
    saleProducts: StorefrontProduct[];
};

function BannerCard({ banner, large = false, compact = false }: { banner?: StorefrontBanner | null; large?: boolean; compact?: boolean }) {
    if (!banner) {
        return <div className={`border border-slate-200 bg-slate-100 ${large ? 'min-h-[384px]' : compact ? 'min-h-[180px]' : 'min-h-[240px]'}`} />;
    }

    return (
        <Link href={banner.cta_url || '/tienda/catalogo'} className={`group relative block overflow-hidden border border-slate-200 bg-slate-100 ${large ? 'min-h-[384px]' : compact ? 'min-h-[180px]' : 'min-h-[240px]'}`}>
            {banner.image ? <img src={banner.image} alt={banner.title ?? 'Banner'} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : null}
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.24),rgba(15,23,42,0.18))]" />
            <div className="relative z-10 flex h-full flex-col justify-end p-5 text-slate-900">
                {banner.badge ? <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--storefront-accent)]">{banner.badge}</p> : null}
                {banner.title ? <p className={`mt-2 font-bold leading-tight ${large ? 'max-w-lg text-4xl' : compact ? 'text-xl' : 'text-2xl'}`}>{banner.title}</p> : null}
                {banner.description ? <p className="mt-2 max-w-md text-sm leading-6 text-slate-700">{banner.description}</p> : null}
                {banner.cta_label ? <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold uppercase text-[var(--storefront-accent)]">{banner.cta_label}<ArrowRight className="size-4" /></p> : null}
            </div>
        </Link>
    );
}

function CategorySidebar({ categories }: { categories: StorefrontCategory[] }) {
    const icons = [Flame, Package2, Smartphone, MonitorSmartphone, Speaker, Tv, Shirt];

    return (
        <div className="border border-slate-200 bg-white">
            {categories.slice(0, 10).map((category, index) => {
                const Icon = icons[index % icons.length];

                return (
                    <Link
                        key={category.id}
                        href={`/tienda/catalogo?category=${category.slug}`}
                        className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 text-[15px] text-slate-700 transition hover:bg-slate-50 hover:text-[var(--storefront-accent)]"
                    >
                        <Icon className="size-4" />
                        <span>{category.name}</span>
                    </Link>
                );
            })}
        </div>
    );
}

function HomeCard({ card, products }: { card: { title: string; eyebrow?: string | null; description?: string | null; cta_label?: string | null; cta_url?: string | null }; products: StorefrontProduct[] }) {
    return (
        <div className="border border-slate-200 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{card.eyebrow || 'Featured'}</p>
            <div className="mt-2 flex items-center justify-between gap-3">
                <h3 className="text-2xl font-bold text-slate-900">{card.title}</h3>
                {card.cta_label && card.cta_url ? (
                    <Link href={card.cta_url} className="text-sm font-bold uppercase text-[var(--storefront-accent)]">
                        {card.cta_label}
                    </Link>
                ) : null}
            </div>
            {card.description ? <p className="mt-2 text-sm text-slate-600">{card.description}</p> : null}
            <div className="mt-4 space-y-4">
                {products.slice(0, 3).map((product) => (
                    <div key={product.id} className="grid grid-cols-[80px_1fr] gap-4">
                        <Link href={`/tienda/productos/${product.slug}`} className="block overflow-hidden border border-slate-200 bg-slate-100">
                            {product.image ? <img src={product.image} alt={product.name} className="h-20 w-20 object-cover" /> : null}
                        </Link>
                        <div>
                            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">{product.brand_entity?.name || product.brand || product.category?.name}</p>
                            <Link href={`/tienda/productos/${product.slug}`} className="mt-1 block text-sm font-semibold text-slate-900 hover:text-[var(--storefront-accent)]">
                                {product.name}
                            </Link>
                            <p className="mt-2 text-base font-bold text-slate-900">S/ {(product.sale_price ?? product.price).toFixed(2)}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function StorefrontHome({
    store,
    filters,
    navigationCategories,
    quickCategories,
    heroBanners,
    promoBanners,
    featuredBrands,
    categoryFloors,
    branches,
    settings,
    featuredProducts,
    latestProducts,
    saleProducts,
}: HomeProps) {
    const safeNavigationCategories = navigationCategories ?? [];
    const safeQuickCategories = quickCategories ?? [];
    const safeHeroBanners = heroBanners ?? [];
    const safePromoBanners = promoBanners ?? [];
    const safeFeaturedBrands = featuredBrands ?? [];
    const safeCategoryFloors = categoryFloors ?? [];
    const safeBranches = branches ?? [];
    const safeFeaturedProducts = featuredProducts ?? [];
    const safeLatestProducts = latestProducts ?? [];
    const safeSaleProducts = saleProducts ?? [];
    const safeSettings = {
        home_featured_cards: [],
        ...settings,
    };
    const [search, setSearch] = useState(filters.search);
    const heroMain = safeHeroBanners.find((item) => item.section_key === 'hero_main') ?? safeHeroBanners[0];
    const heroSecondaryLeft = safeHeroBanners.find((item) => item.section_key === 'hero_secondary_left') ?? safePromoBanners[0];
    const heroSecondaryRight = safeHeroBanners.find((item) => item.section_key === 'hero_secondary_right') ?? safePromoBanners[1];
    const homeCards = safeSettings.home_featured_cards.length > 0
        ? safeSettings.home_featured_cards
        : [
              { title: 'Destacados', eyebrow: 'Curado', description: 'Productos priorizados para conversion.', cta_label: 'Ver catalogo', cta_url: '/tienda/catalogo', product_source: 'featured' },
              { title: 'Nuevos', eyebrow: 'Novedades', description: 'Ultimos ingresos publicados en tienda.', cta_label: 'Ver novedades', cta_url: '/tienda/catalogo', product_source: 'latest' },
              { title: 'Ofertas', eyebrow: 'Promo', description: 'Productos con precio rebajado visibles en home.', cta_label: 'Ver ofertas', cta_url: '/tienda/ofertas', product_source: 'sale' },
          ];
    const sourceMap: Record<string, StorefrontProduct[]> = {
        featured: safeFeaturedProducts,
        latest: safeLatestProducts,
        sale: safeSaleProducts,
    };
    const stripProducts = safeQuickCategories.flatMap((category) => category.children ?? []).slice(0, 5);
    const brandRail = safeFeaturedBrands.length > 0 ? [...safeFeaturedBrands, ...safeFeaturedBrands] : [];

    return (
        <StorefrontShell title="Tienda" store={store} branches={safeBranches}>
            <section className="grid gap-4 lg:grid-cols-[270px_1fr]">
                <CategorySidebar categories={safeNavigationCategories.length > 0 ? safeNavigationCategories : safeQuickCategories} />

                <div className="grid gap-4 xl:grid-cols-[1fr_188px]">
                    <div className="space-y-4">
                        <BannerCard banner={heroMain} large />
                        <div className="grid grid-cols-5 gap-0 border border-slate-200 bg-white">
                            {stripProducts.length > 0
                                ? stripProducts.map((item, index) => (
                                      <Link key={`${item.slug}-${index}`} href={`/tienda/catalogo?category=${item.slug}`} className="flex min-h-[124px] flex-col items-center justify-center gap-3 border-r border-slate-200 px-3 py-5 text-center last:border-r-0 hover:bg-slate-50">
                                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                                              <Package2 className="size-6" />
                                          </div>
                                          <span className="text-sm font-bold uppercase text-slate-800">{item.name}</span>
                                      </Link>
                                  ))
                                : safeQuickCategories.slice(0, 5).map((category, index) => (
                                      <Link key={`${category.slug}-${index}`} href={`/tienda/catalogo?category=${category.slug}`} className="flex min-h-[124px] flex-col items-center justify-center gap-3 border-r border-slate-200 px-3 py-5 text-center last:border-r-0 hover:bg-slate-50">
                                          <div className="overflow-hidden rounded-full bg-slate-100">
                                              {category.image ? <img src={category.image} alt={category.name} className="h-14 w-14 object-cover" /> : <Package2 className="m-4 size-6 text-slate-700" />}
                                          </div>
                                          <span className="text-sm font-bold uppercase text-slate-800">{category.name}</span>
                                      </Link>
                                  ))}
                        </div>
                    </div>

                    <div className="grid gap-4">
                        <BannerCard banner={heroSecondaryLeft} compact />
                        <BannerCard banner={heroSecondaryRight} compact />
                    </div>
                </div>
            </section>

            <section className="mt-10 space-y-5 overflow-hidden">
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{safeSettings.home_brands_subtitle || 'Marcas visibles'}</p>
                        <h2 className="mt-2 text-3xl font-bold text-slate-900">{safeSettings.home_brands_title || 'Explora por marca'}</h2>
                    </div>
                    <Link href="/tienda/marcas" className="text-sm font-bold uppercase text-[var(--storefront-accent)]">
                        Ver todas
                    </Link>
                </div>
                {brandRail.length > 0 ? (
                    <>
                        <style>{`
                            @keyframes storefront-brand-marquee {
                                from { transform: translateX(0); }
                                to { transform: translateX(-50%); }
                            }
                        `}</style>
                        <div className="overflow-hidden border border-slate-200 bg-white py-4">
                            <div className="flex min-w-max items-center gap-4 px-4 [animation:storefront-brand-marquee_28s_linear_infinite] hover:[animation-play-state:paused]">
                                {brandRail.map((brand, index) => (
                                    <Link key={`${brand.id}-${index}`} href={`/tienda/marcas/${brand.slug}`} className="flex min-h-[88px] min-w-[180px] items-center justify-center border border-slate-200 bg-white px-6 py-4 hover:border-[var(--storefront-accent)]">
                                        {brand.logo ? <img src={brand.logo} alt={brand.name} className="max-h-12 w-auto object-contain" /> : <span className="text-sm font-bold uppercase">{brand.name}</span>}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </>
                ) : null}
            </section>

            <section className="mt-10 space-y-5">
                <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{safeSettings.home_featured_subtitle || 'Home cards'}</p>
                        <h2 className="mt-2 text-3xl font-bold text-slate-900">{safeSettings.home_featured_title || 'Cards comerciales del home'}</h2>
                </div>
                <div className="grid gap-5 xl:grid-cols-3">
                    {homeCards.map((card, index) => (
                        <HomeCard key={`${card.title}-${index}`} card={card} products={sourceMap[card.product_source || 'featured'] ?? safeFeaturedProducts} />
                    ))}
                </div>
            </section>

            <section className="mt-10 space-y-8">
                {safeCategoryFloors.map((floor) => (
                    <div key={floor.id} className="border border-slate-200 bg-white p-5">
                        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{floor.product_source}</p>
                                <h2 className="mt-2 text-3xl font-bold text-slate-900">{floor.title}</h2>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {floor.category.children?.map((child) => (
                                    <Link key={child.id} href={`/tienda/catalogo?category=${child.slug}`} className="text-sm font-medium text-slate-500 hover:text-[var(--storefront-accent)]">
                                        {child.name}
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <div className="grid gap-5 xl:grid-cols-[260px_1fr]">
                            <div>{floor.banner ? <BannerCard banner={floor.banner} /> : null}</div>
                            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                {floor.products.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </section>

            <section className="mt-10 border border-slate-200 bg-white p-5">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{safeSettings.home_categories_subtitle || 'Promociones'}</p>
                        <h2 className="mt-2 text-3xl font-bold text-slate-900">{safeSettings.home_categories_title || 'Bloques promocionales'}</h2>
                    </div>
                    <div className="flex items-center overflow-hidden border border-slate-300 bg-white">
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={safeSettings.hero_search_placeholder || 'Enter keyword here . . .'}
                            className="h-11 min-w-[260px] border-0 shadow-none focus-visible:ring-0"
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    router.get('/tienda/buscar', { search }, { preserveScroll: true });
                                }
                            }}
                        />
                        <Button type="button" onClick={() => router.get('/tienda/buscar', { search }, { preserveScroll: true })} className="h-11 rounded-none bg-[var(--storefront-accent)] px-6 font-bold uppercase text-white hover:opacity-90">
                            Search
                        </Button>
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                    {safePromoBanners.map((banner) => (
                        <BannerCard key={banner.id} banner={banner} />
                    ))}
                </div>
            </section>
        </StorefrontShell>
    );
}
