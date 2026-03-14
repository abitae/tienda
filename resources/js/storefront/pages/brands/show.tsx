import { Link } from '@inertiajs/react';
import { ProductCard } from '@/storefront/components/product-card';
import { StorefrontShell } from '@/storefront/components/storefront-shell';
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
    return (
        <StorefrontShell title={brand.name} store={store} branches={branches}>
            <div className="space-y-6">
                <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
                    <div className="aspect-[10/3] bg-slate-100">
                        {brand.cover_image ? <img src={brand.cover_image} alt={brand.name} className="h-full w-full object-cover" /> : null}
                    </div>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            {brand.logo ? <img src={brand.logo} alt={brand.name} className="h-16 w-16 rounded-2xl object-contain" /> : null}
                            <div>
                                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Marca</p>
                                <h1 className="mt-2 text-4xl font-semibold text-slate-950">{brand.name}</h1>
                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">{brand.description || 'Coleccion comercial conectada al catalogo real.'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-600">{pagination.total} productos disponibles</p>
                    <Link href="/tienda/marcas" className="text-sm font-semibold text-slate-900">Volver a marcas</Link>
                </div>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </div>
        </StorefrontShell>
    );
}
