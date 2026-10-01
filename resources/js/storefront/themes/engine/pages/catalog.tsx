import { Link, router } from '@inertiajs/react';
import { Reveal } from '@/storefront/motion';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useThemeDefinition } from '@/storefront/themes/engine/use-theme';
import type { StorefrontBranchOption, StorefrontBrand, StorefrontCategory, StorefrontProduct, StorefrontStoreInfo } from '@/storefront/types';

type CatalogProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    products: StorefrontProduct[];
    pagination: { current_page: number; last_page: number; total: number };
    filters: { search: string; category: string; brand: string; offers_only?: boolean };
    navigationCategories: StorefrontCategory[];
    featuredBrands: StorefrontBrand[];
};

function money(product: StorefrontProduct) {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(product.sale_price ?? product.price);
}

export default function ThemedCatalog({ store, branches, products, pagination, filters, navigationCategories, featuredBrands }: CatalogProps) {
    const Shell = useStorefrontShell();
    const theme = useThemeDefinition();
    const gridClass =
        theme.catalog === 'dense-grid' || theme.catalog === 'spec-grid'
            ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            : theme.catalog === 'masonry'
              ? 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'
              : theme.catalog === 'aisle'
                ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid gap-5 md:grid-cols-2 xl:grid-cols-3';

    const filtersBlock = (
        <div className="space-y-4">
            <div className="border p-4" style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius === '999px' ? '1.25rem' : theme.radius }}>
                <p className="text-xs uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
                    Categorias
                </p>
                <div className="mt-3 space-y-1">
                    {navigationCategories.map((category) => (
                        <Link
                            key={category.id}
                            href={`/tienda/catalogo?category=${category.slug}`}
                            className="sf-lift block px-3 py-2 text-sm transition"
                            style={{
                                background: filters.category === category.slug ? 'var(--storefront-accent)' : 'transparent',
                                color: filters.category === category.slug ? (theme.dark ? '#020617' : '#fff') : theme.ink,
                                borderRadius: theme.radius,
                            }}
                        >
                            {category.name}
                        </Link>
                    ))}
                </div>
            </div>
            <div className="border p-4" style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius === '999px' ? '1.25rem' : theme.radius }}>
                <p className="text-xs uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
                    Marcas
                </p>
                <div className="mt-3 space-y-1">
                    {featuredBrands.map((brand) => (
                        <Link
                            key={brand.id}
                            href={`/tienda/catalogo?brand=${brand.slug}`}
                            className="block px-3 py-2 text-sm"
                            style={{
                                background: filters.brand === brand.slug ? theme.surfaceAlt : 'transparent',
                                borderRadius: theme.radius,
                            }}
                        >
                            {brand.name}
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );

    const productCards = products.map((product, index) => (
        <Reveal
            key={product.id}
            delay={Math.min(index, 10) * 40}
            className="sf-lift group overflow-hidden border"
            style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius === '999px' ? '1.25rem' : theme.radius }}
        >
            <Link href={`/tienda/productos/${product.slug}`} className="sf-focus-ring block">
                <div className={`sf-img-zoom ${theme.catalog === 'masonry' ? 'aspect-[4/5]' : 'aspect-square'}`} style={{ background: theme.surfaceAlt }}>
                    {product.image ? <img src={product.image} alt={product.name} className="h-full w-full object-cover" loading="lazy" /> : null}
                </div>
                <div className={theme.key === 'fresh' ? 'px-2 py-4 text-center' : 'space-y-1 p-4'}>
                    {theme.key === 'fresh' ? null : (
                        <p className="text-xs uppercase tracking-[0.14em]" style={{ color: theme.muted }}>
                            {product.brand_entity?.name || product.brand || product.category?.name}
                        </p>
                    )}
                    <div className={theme.key === 'fresh' ? 'space-y-2' : 'flex items-start justify-between gap-3'}>
                        <p className={theme.key === 'fresh' ? 'text-base font-normal md:text-lg' : 'font-semibold leading-snug transition group-hover:opacity-80'}>{product.name}</p>
                        <p className={theme.key === 'fresh' ? 'text-xl' : 'shrink-0 text-sm font-bold'} style={{ color: theme.key === 'fresh' ? theme.ink : 'var(--storefront-accent)' }}>
                            {theme.key === 'fresh' ? `S/.${(product.sale_price ?? product.price).toFixed(2)}` : money(product)}
                        </p>
                    </div>
                    {theme.catalog === 'spec-grid' ? <p className="text-xs" style={{ color: theme.muted }}>SKU {product.sku}</p> : null}
                </div>
            </Link>
        </Reveal>
    ));

    return (
        <Shell title={filters.offers_only ? 'Ofertas' : 'Catalogo'} store={store} branches={branches}>
            {theme.key === 'fresh' ? (
                <h1 className="mb-6 inline-flex flex-col font-medium">
                    <span className="text-xl" style={{ color: 'var(--storefront-accent)' }}>
                        {filters.offers_only ? 'Otras opciones en' : 'Revisa nuestros productos'}
                    </span>
                    <span className="text-3xl text-black md:text-5xl">
                        {filters.offers_only ? 'Ofertas' : (navigationCategories.find((category) => category.slug === filters.category)?.name || 'Catalogo')}
                    </span>
                </h1>
            ) : (
                <div className="mb-6 border p-5 md:p-7 sf-page-enter" style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius === '999px' ? '1.5rem' : theme.radius }}>
                    <p className="text-xs uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
                        {filters.offers_only ? 'Promociones' : 'Catalogo'}
                    </p>
                    <h1 className="mt-2 text-3xl font-semibold md:text-5xl" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                        {filters.offers_only ? 'Ofertas y promociones' : 'Explora el catalogo'}
                    </h1>
                    <p className="mt-3 text-sm" style={{ color: theme.muted }}>
                        {pagination.total} productos{filters.search ? ` para "${filters.search}"` : ''}.
                    </p>
                </div>
            )}

            {theme.catalog === 'top-filters' || theme.catalog === 'aisle' ? (
                <div className="mb-5 flex flex-wrap gap-2">
                    {navigationCategories.map((category) => (
                        <Link
                            key={category.id}
                            href={`/tienda/catalogo?category=${category.slug}`}
                            className="border px-4 py-2 text-sm font-semibold"
                            style={{
                                borderColor: theme.border,
                                background: filters.category === category.slug ? 'var(--storefront-accent)' : theme.card,
                                color: filters.category === category.slug ? '#fff' : theme.ink,
                                borderRadius: theme.radius,
                            }}
                        >
                            {category.name}
                        </Link>
                    ))}
                </div>
            ) : null}

            {theme.catalog === 'sidebar' || theme.catalog === 'dense-grid' ? (
                <div className="grid gap-6 xl:grid-cols-[0.28fr_1fr]">
                    <aside>{filtersBlock}</aside>
                    <section className={gridClass}>{productCards}</section>
                </div>
            ) : (
                <section className={gridClass}>{productCards}</section>
            )}

            {pagination.last_page > 1 ? (
                <div className="mt-8 flex justify-center gap-2">
                    {Array.from({ length: pagination.last_page }, (_, index) => index + 1).map((page) => (
                        <button
                            key={page}
                            type="button"
                            onClick={() => router.get('/tienda/catalogo', { ...filters, page }, { preserveScroll: true })}
                            className="min-w-10 border px-3 py-2 text-sm"
                            style={{
                                borderColor: theme.border,
                                background: page === pagination.current_page ? 'var(--storefront-accent)' : theme.card,
                                color: page === pagination.current_page ? (theme.dark ? '#020617' : '#fff') : theme.ink,
                                borderRadius: theme.radius,
                            }}
                        >
                            {page}
                        </button>
                    ))}
                </div>
            ) : null}
        </Shell>
    );
}
