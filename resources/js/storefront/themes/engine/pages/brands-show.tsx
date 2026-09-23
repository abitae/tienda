import { Link } from '@inertiajs/react';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useThemeDefinition } from '@/storefront/themes/engine/use-theme';
import type { StorefrontBrand, StorefrontBranchOption, StorefrontProduct, StorefrontStoreInfo } from '@/storefront/types';

type BrandsShowProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    brand: StorefrontBrand;
    products: StorefrontProduct[];
};

function money(product: StorefrontProduct) {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(product.sale_price ?? product.price);
}

export default function ThemedBrandsShow({ store, branches, brand, products }: BrandsShowProps) {
    const Shell = useStorefrontShell();
    const theme = useThemeDefinition();
    const radius = theme.radius === '999px' ? '1.25rem' : theme.radius;

    return (
        <Shell title={brand.name} store={store} branches={branches}>
            <section className="overflow-hidden border" style={{ borderColor: theme.border, background: theme.card, borderRadius: radius }}>
                <div className="aspect-[21/8]" style={{ background: theme.surfaceAlt }}>
                    {brand.cover_image || brand.logo ? <img src={brand.cover_image || brand.logo || ''} alt={brand.name} className="h-full w-full object-cover" /> : null}
                </div>
                <div className="p-6 md:p-8">
                    <p className="text-xs uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
                        Marca
                    </p>
                    <h1 className="mt-2 text-4xl font-semibold" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                        {brand.name}
                    </h1>
                    {brand.description ? <p className="mt-4 max-w-2xl text-sm leading-7" style={{ color: theme.muted }}>{brand.description}</p> : null}
                </div>
            </section>
            <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                    <Link key={product.id} href={`/tienda/productos/${product.slug}`} className="overflow-hidden border" style={{ borderColor: theme.border, background: theme.card, borderRadius: radius }}>
                        <div className="aspect-square" style={{ background: theme.surfaceAlt }}>
                            {product.image ? <img src={product.image} alt={product.name} className="h-full w-full object-cover" /> : null}
                        </div>
                        <div className="p-4">
                            <p className="font-semibold">{product.name}</p>
                            <p className="mt-1 text-sm font-bold" style={{ color: 'var(--storefront-accent)' }}>{money(product)}</p>
                        </div>
                    </Link>
                ))}
            </section>
        </Shell>
    );
}
