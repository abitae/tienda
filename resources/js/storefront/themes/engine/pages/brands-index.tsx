import { Link } from '@inertiajs/react';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useThemeDefinition } from '@/storefront/themes/engine/use-theme';
import type { StorefrontBrand, StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type BrandsIndexProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    brands: StorefrontBrand[];
};

export default function ThemedBrandsIndex({ store, branches, brands }: BrandsIndexProps) {
    const Shell = useStorefrontShell();
    const theme = useThemeDefinition();
    const radius = theme.radius === '999px' ? '1.25rem' : theme.radius;

    return (
        <Shell title="Marcas" store={store} branches={branches}>
            <div className="mb-8">
                <p className="text-xs uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
                    Directorio
                </p>
                <h1 className="mt-2 text-4xl font-semibold" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                    Marcas
                </h1>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {brands.map((brand) => (
                    <Link key={brand.id} href={`/tienda/marcas/${brand.slug}`} className="overflow-hidden border" style={{ borderColor: theme.border, background: theme.card, borderRadius: radius }}>
                        <div className="aspect-[16/10]" style={{ background: theme.surfaceAlt }}>
                            {brand.cover_image || brand.logo ? <img src={brand.cover_image || brand.logo || ''} alt={brand.name} className="h-full w-full object-cover" /> : null}
                        </div>
                        <div className="p-4">
                            <p className="text-lg font-semibold">{brand.name}</p>
                            {brand.description ? <p className="mt-2 line-clamp-2 text-sm" style={{ color: theme.muted }}>{brand.description}</p> : null}
                        </div>
                    </Link>
                ))}
            </div>
        </Shell>
    );
}
