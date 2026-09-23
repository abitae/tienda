import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { ProductCard } from '@/storefront/components/product-card';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBrand, StorefrontBranchOption, StorefrontProduct, StorefrontStoreInfo } from '@/storefront/types';

type BrandShowPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    brand: StorefrontBrand;
    products: StorefrontProduct[];
    pagination: {
        current_page: number;
        last_page: number;
        total: number;
    };
};

export default function StorefrontBrandShow({ store, branches, brand, products, pagination }: BrandShowPageProps) {
    const Shell = useStorefrontShell();
    return (
        <Shell title={brand.name} store={store} branches={branches}>
            <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <Link href="/tienda" className="hover:text-[var(--storefront-accent)]">Home</Link>
                <ChevronRight className="size-3.5 opacity-50" />
                <Link href="/tienda/marcas" className="hover:text-[var(--storefront-accent)]">Vendors</Link>
                <ChevronRight className="size-3.5 opacity-50" />
                <span className="font-semibold text-[var(--ecom-ink,#253d4e)]">{brand.name}</span>
            </nav>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="aspect-[10/3] bg-[#f7f8fa]">
                    {brand.cover_image ? <img src={brand.cover_image} alt={brand.name} className="h-full w-full object-cover" /> : null}
                </div>
                <div className="p-6">
                    <div className="flex items-center gap-4">
                        {brand.logo ? <img src={brand.logo} alt={brand.name} className="h-16 w-16 rounded-2xl border border-slate-100 object-contain p-2" /> : null}
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Vendor Single</p>
                            <h1 className="mt-1 text-3xl font-black text-[var(--ecom-ink,#253d4e)] md:text-4xl">{brand.name}</h1>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">{brand.description || 'Brand collection connected to the live catalog.'}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-slate-600">
                    Showing <strong>{pagination.total}</strong> products
                </p>
                <Link href="/tienda/marcas" className="text-sm font-bold text-[var(--storefront-accent)]">
                    Back to vendors
                </Link>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </Shell>
    );
}
