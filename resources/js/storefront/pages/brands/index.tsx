import { Link } from '@inertiajs/react';
import { StorefrontShell } from '@/storefront/components/storefront-shell';
import type { StorefrontBrand, StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type BrandsPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    brands: StorefrontBrand[];
};

export default function StorefrontBrandsIndex({ store, branches, brands }: BrandsPageProps) {
    return (
        <StorefrontShell title="Marcas" store={store} branches={branches}>
            <div className="space-y-6">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Marcas del catalogo</p>
                    <h1 className="mt-2 text-4xl font-semibold text-slate-950">Compra por marca</h1>
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {brands.map((brand) => (
                        <Link key={brand.id} href={`/tienda/marcas/${brand.slug}`} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1">
                            <div className="aspect-[5/3] bg-slate-100">
                                {brand.cover_image ? <img src={brand.cover_image} alt={brand.name} className="h-full w-full object-cover" /> : null}
                            </div>
                            <div className="p-5">
                                <div className="flex items-center gap-3">
                                    {brand.logo ? <img src={brand.logo} alt={brand.name} className="h-10 w-10 rounded-full object-contain" /> : null}
                                    <div>
                                        <p className="font-semibold text-slate-950">{brand.name}</p>
                                        <p className="text-sm text-slate-500">{brand.description || 'Explora productos de esta marca.'}</p>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </StorefrontShell>
    );
}
