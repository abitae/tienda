import { Link, router } from '@inertiajs/react';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '@/storefront/components/product-card';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type {
    StorefrontBranchOption,
    StorefrontBrand,
    StorefrontCategory,
    StorefrontProduct,
    StorefrontStoreInfo,
} from '@/storefront/types';

type CatalogProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    products: StorefrontProduct[];
    pagination: {
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search: string;
        category: string;
        brand: string;
        offers_only?: boolean;
    };
    navigationCategories: StorefrontCategory[];
    featuredBrands: StorefrontBrand[];
};

export default function StorefrontCatalogPage({
    store,
    branches,
    products,
    pagination,
    filters,
    navigationCategories,
    featuredBrands,
}: CatalogProps) {
    const Shell = useStorefrontShell();
    const basePath = filters.offers_only ? '/tienda/ofertas' : '/tienda/catalogo';
    const activeCategory = navigationCategories.find((item) => item.slug === filters.category);
    const from = pagination.total === 0 ? 0 : (pagination.current_page - 1) * products.length + 1;
    const to = Math.min(pagination.current_page * products.length, pagination.total);

    function applyFilters(next: Partial<CatalogProps['filters']> & { page?: number }) {
        router.get(basePath, { ...filters, ...next }, { preserveScroll: true });
    }

    return (
        <Shell title={filters.offers_only ? 'Special Offer' : 'Shop'} store={store} branches={branches}>
            {/* Breadcrumb */}
            <nav className="sf-breadcrumb">
                <Link href="/tienda">Home</Link>
                <ChevronRight className="size-3.5 opacity-50" />
                <Link href="/tienda/catalogo">Shop</Link>
                {activeCategory ? (
                    <>
                        <ChevronRight className="size-3.5 opacity-50" />
                        <span className="current">{activeCategory.name}</span>
                    </>
                ) : filters.offers_only ? (
                    <>
                        <ChevronRight className="size-3.5 opacity-50" />
                        <span className="current">Special Offer</span>
                    </>
                ) : null}
            </nav>

            <div className="grid gap-6 xl:grid-cols-[260px_1fr]">
                <aside className="space-y-5">
                    <div className="sf-sidebar-box">
                        <h2 className="border-b border-[var(--ecom-border)] pb-3 text-base font-bold text-[var(--ecom-navy)]">Product Categories</h2>
                        <div className="mt-3 space-y-1">
                            <button
                                type="button"
                                onClick={() => applyFilters({ category: '', page: 1 })}
                                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${!filters.category ? 'bg-slate-50 font-bold text-[var(--storefront-accent)]' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <span>All categories</span>
                                <span className="text-xs text-slate-400">{pagination.total}</span>
                            </button>
                            {navigationCategories.map((category) => (
                                <div key={category.id}>
                                    <button
                                        type="button"
                                        onClick={() => applyFilters({ category: category.slug, page: 1 })}
                                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${filters.category === category.slug ? 'bg-slate-50 font-bold text-[var(--storefront-accent)]' : 'text-slate-600 hover:bg-slate-50'}`}
                                    >
                                        <span>{category.name}</span>
                                        <span className="text-xs text-slate-400">{category.products_count}</span>
                                    </button>
                                    {(category.children?.length ?? 0) > 0 && (filters.category === category.slug || category.children?.some((c) => c.slug === filters.category)) ? (
                                        <div className="mb-1 ml-3 border-l border-slate-100 pl-3">
                                            {category.children?.map((child) => (
                                                <button
                                                    key={child.id}
                                                    type="button"
                                                    onClick={() => applyFilters({ category: child.slug, page: 1 })}
                                                    className={`block w-full rounded-lg px-2 py-1.5 text-left text-sm ${filters.category === child.slug ? 'font-bold text-[var(--storefront-accent)]' : 'text-slate-500 hover:text-[var(--ecom-ink,#253d4e)]'}`}
                                                >
                                                    {child.name}
                                                </button>
                                            ))}
                                        </div>
                                    ) : null}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="sf-sidebar-box">
                        <h2 className="border-b border-[var(--ecom-border)] pb-3 text-base font-bold text-[var(--ecom-navy)]">Filter by Brands</h2>
                        <div className="mt-3 max-h-64 space-y-1 overflow-y-auto">
                            <button
                                type="button"
                                onClick={() => applyFilters({ brand: '', page: 1 })}
                                className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm ${!filters.brand ? 'font-bold text-[var(--storefront-accent)]' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <span className={`inline-flex size-4 items-center justify-center rounded border ${!filters.brand ? 'border-[var(--storefront-accent)] bg-[var(--storefront-accent)] text-white' : 'border-slate-300'}`}>
                                    {!filters.brand ? '✓' : ''}
                                </span>
                                All brands
                            </button>
                            {featuredBrands.map((brand) => (
                                <button
                                    key={brand.id}
                                    type="button"
                                    onClick={() => applyFilters({ brand: brand.slug, page: 1 })}
                                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm ${filters.brand === brand.slug ? 'font-bold text-[var(--storefront-accent)]' : 'text-slate-600 hover:bg-slate-50'}`}
                                >
                                    <span className={`inline-flex size-4 items-center justify-center rounded border ${filters.brand === brand.slug ? 'border-[var(--storefront-accent)] bg-[var(--storefront-accent)] text-white' : 'border-slate-300'}`}>
                                        {filters.brand === brand.slug ? '✓' : ''}
                                    </span>
                                    {brand.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl bg-[var(--ecom-navy,#0e224d)] p-5 text-white">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">Special offer</p>
                        <h3 className="mt-2 text-xl font-black">Save up to 20%</h3>
                        <p className="mt-2 text-sm text-white/75">Seasonal deals on selected products.</p>
                        <Link href="/tienda/ofertas" className="mt-4 inline-flex rounded-lg bg-[var(--storefront-accent)] px-4 py-2 text-xs font-bold uppercase tracking-wide">
                            Shop now
                        </Link>
                    </div>
                </aside>

                <section className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
                        <div className="flex items-center gap-3 text-sm text-slate-600">
                            <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 font-semibold text-[var(--ecom-ink,#253d4e)]">
                                <SlidersHorizontal className="size-4" />
                                All Filters
                            </span>
                            <span>
                                Showing <strong className="text-[var(--ecom-ink,#253d4e)]">{from}–{to}</strong> of{' '}
                                <strong className="text-[var(--ecom-ink,#253d4e)]">{pagination.total}</strong> results
                                {filters.search ? ` for "${filters.search}"` : ''}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-[var(--ecom-ink,#253d4e)] outline-none"
                                defaultValue="latest"
                                aria-label="Sort products"
                            >
                                <option value="latest">Latest products</option>
                                <option value="price-asc">Price: Low to High</option>
                                <option value="price-desc">Price: High to Low</option>
                                <option value="name">Name</option>
                            </select>
                            <select
                                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-[var(--ecom-ink,#253d4e)] outline-none"
                                defaultValue="30"
                                aria-label="Items per page"
                            >
                                <option value="12">12 items</option>
                                <option value="24">24 items</option>
                                <option value="30">30 items</option>
                            </select>
                        </div>
                    </div>

                    {products.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                            <p className="text-lg font-bold text-[var(--ecom-ink,#253d4e)]">No products found</p>
                            <p className="mt-2 text-sm text-slate-500">Try another category or clear your filters.</p>
                            <button type="button" onClick={() => applyFilters({ category: '', brand: '', search: '', page: 1 })} className="mt-5 rounded-lg bg-[var(--ecom-navy,#0e224d)] px-4 py-2 text-sm font-bold text-white">
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid gap-0 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                            {products.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
                        <p className="text-sm text-slate-600">
                            Page {pagination.current_page} of {pagination.last_page}
                        </p>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                disabled={pagination.current_page <= 1}
                                onClick={() => applyFilters({ page: pagination.current_page - 1 })}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-[var(--ecom-ink,#253d4e)] disabled:opacity-40"
                            >
                                Previous
                            </button>
                            <button
                                type="button"
                                disabled={pagination.current_page >= pagination.last_page}
                                onClick={() => applyFilters({ page: pagination.current_page + 1 })}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-[var(--ecom-ink,#253d4e)] disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </Shell>
    );
}
