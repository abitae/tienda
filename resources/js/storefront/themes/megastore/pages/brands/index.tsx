import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBrand, StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type BrandsPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    brands: StorefrontBrand[];
};

export default function StorefrontBrandsIndex({ store, branches, brands }: BrandsPageProps) {
    const Shell = useStorefrontShell();
    return (
        <Shell title="Vendors" store={store} branches={branches}>
            <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <Link href="/tienda" className="hover:text-[var(--storefront-accent)]">Home</Link>
                <ChevronRight className="size-3.5 opacity-50" />
                <span className="font-semibold text-[var(--ecom-ink,#253d4e)]">Vendors</span>
            </nav>

            <div className="mb-6">
                <h1 className="text-3xl font-black text-[var(--ecom-ink,#253d4e)]">Vendors Listing</h1>
                <p className="mt-1 text-sm text-slate-500">Browse brands available in the storefront catalog.</p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {brands.map((brand) => (
                    <Link
                        key={brand.id}
                        href={`/tienda/marcas/${brand.slug}`}
                        className="sf-lift overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-[var(--storefront-accent)]"
                    >
                        <div className="aspect-[5/3] bg-[#f7f8fa]">
                            {brand.cover_image ? (
                                <img src={brand.cover_image} alt={brand.name} className="h-full w-full object-cover" />
                            ) : brand.logo ? (
                                <div className="flex h-full items-center justify-center p-8">
                                    <img src={brand.logo} alt={brand.name} className="max-h-16 w-auto object-contain" />
                                </div>
                            ) : null}
                        </div>
                        <div className="p-5">
                            <div className="flex items-center gap-3">
                                {brand.logo ? <img src={brand.logo} alt={brand.name} className="h-10 w-10 rounded-full border border-slate-100 object-contain p-1" /> : null}
                                <div>
                                    <p className="font-bold text-[var(--ecom-ink,#253d4e)]">{brand.name}</p>
                                    <p className="line-clamp-2 text-sm text-slate-500">{brand.description || 'Explore products from this brand.'}</p>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </Shell>
    );
}
