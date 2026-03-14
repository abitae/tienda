import { Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/storefront/components/product-card';
import { StorefrontShell } from '@/storefront/components/storefront-shell';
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
    return (
        <StorefrontShell title="Catalogo" store={store} branches={branches}>
            <div className="grid gap-6 xl:grid-cols-[0.28fr_1fr]">
                <aside className="space-y-5">
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Categorias</p>
                        <div className="mt-4 space-y-2">
                            {navigationCategories.map((category) => (
                                <Link key={category.id} href={`/tienda/catalogo?category=${category.slug}`} className={`block rounded-xl px-3 py-2 text-sm ${filters.category === category.slug ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
                                    {category.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Marcas</p>
                        <div className="mt-4 space-y-2">
                            {featuredBrands.map((brand) => (
                                <Link key={brand.id} href={`/tienda/catalogo?brand=${brand.slug}`} className={`block rounded-xl px-3 py-2 text-sm ${filters.brand === brand.slug ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
                                    {brand.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                </aside>

                <section className="space-y-6">
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{filters.offers_only ? 'Ofertas activas' : 'Catalogo conectado'}</p>
                        <h1 className="mt-2 text-4xl font-semibold text-slate-950">{filters.offers_only ? 'Ofertas y promociones' : 'Explora el catalogo'}</h1>
                        <p className="mt-3 text-sm leading-7 text-slate-600">
                            {pagination.total} productos disponibles{filters.search ? ` para "${filters.search}"` : ''}.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>

                    <div className="flex items-center justify-between rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-600">Pagina {pagination.current_page} de {pagination.last_page}</p>
                        <div className="flex gap-2">
                            <Button variant="outline" disabled={pagination.current_page <= 1} onClick={() => router.get(filters.offers_only ? '/tienda/ofertas' : '/tienda/catalogo', { ...filters, page: pagination.current_page - 1 }, { preserveScroll: true })}>Anterior</Button>
                            <Button variant="outline" disabled={pagination.current_page >= pagination.last_page} onClick={() => router.get(filters.offers_only ? '/tienda/ofertas' : '/tienda/catalogo', { ...filters, page: pagination.current_page + 1 }, { preserveScroll: true })}>Siguiente</Button>
                        </div>
                    </div>
                </section>
            </div>
        </StorefrontShell>
    );
}
