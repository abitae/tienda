import { Link } from '@inertiajs/react';
import { ShoppingBag } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { storefrontError, storefrontSuccess } from '@/storefront/feedback';
import { Reveal } from '@/storefront/motion';
import { useThemeDefinition } from '@/storefront/themes/engine/use-theme';
import type { StorefrontBrand, StorefrontProduct } from '@/storefront/types';

export function money(value: number) {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

export function useCardStyle(extra?: CSSProperties): CSSProperties {
    const theme = useThemeDefinition();
    return {
        borderColor: theme.border,
        background: theme.card,
        borderRadius: theme.cardRadius,
        boxShadow: theme.shadow,
        ...extra,
    };
}

export function SectionHeader({
    eyebrow,
    title,
    actionHref,
    actionLabel,
}: {
    eyebrow?: string | null;
    title: string;
    actionHref?: string;
    actionLabel?: string;
}) {
    const theme = useThemeDefinition();
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
                {eyebrow ? (
                    <p className="text-xs font-semibold uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
                        {eyebrow}
                    </p>
                ) : null}
                <h2 className="mt-2 text-2xl font-semibold md:text-3xl" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                    {title}
                </h2>
            </div>
            {actionHref ? (
                <Link href={actionHref} className="sf-focus-ring text-sm font-semibold transition hover:opacity-70" style={{ color: 'var(--storefront-accent)' }}>
                    {actionLabel || 'Ver todo'}
                </Link>
            ) : null}
        </div>
    );
}

export function PolicyStrip({ items }: { items: Array<{ label: string; value: string }> }) {
    const theme = useThemeDefinition();
    const style = useCardStyle();
    if (!items.length) return null;

    return (
        <Reveal className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {items.slice(0, 4).map((item) => (
                <div key={`${item.label}-${item.value}`} className="border px-4 py-4" style={style}>
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="mt-1 text-sm" style={{ color: theme.muted }}>
                        {item.value}
                    </p>
                </div>
            ))}
        </Reveal>
    );
}

export function BrandRail({ brands, title }: { brands: StorefrontBrand[]; title?: string }) {
    const theme = useThemeDefinition();
    const style = useCardStyle();
    if (!brands.length) return null;

    return (
        <Reveal className="mt-12">
            <SectionHeader eyebrow="Marcas" title={title || 'Casas destacadas'} actionHref="/tienda/marcas" />
            <div className="flex gap-3 overflow-x-auto pb-2">
                {brands.slice(0, 10).map((brand) => (
                    <Link
                        key={brand.id}
                        href={`/tienda/marcas/${brand.slug}`}
                        className="sf-lift sf-focus-ring flex min-w-[9.5rem] shrink-0 flex-col items-center gap-3 border px-4 py-4 text-center"
                        style={style}
                    >
                        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full" style={{ background: theme.surfaceAlt }}>
                            {brand.logo ? <img src={brand.logo} alt={brand.name} className="h-full w-full object-cover" /> : <span className="text-lg font-bold">{brand.name.slice(0, 1)}</span>}
                        </div>
                        <span className="text-sm font-semibold">{brand.name}</span>
                    </Link>
                ))}
            </div>
        </Reveal>
    );
}

export function NewsletterBand({ title, description }: { title?: string | null; description?: string | null }) {
    const theme = useThemeDefinition();
    const style = useCardStyle({
        background: theme.dark ? `linear-gradient(135deg, ${theme.card}, ${theme.surfaceAlt})` : `linear-gradient(135deg, ${theme.surfaceAlt}, ${theme.card})`,
    });
    return (
        <Reveal className="mt-14 overflow-hidden border p-6 md:p-8" style={style}>
            <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-center">
                <div>
                    <p className="text-xs uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
                        Novedades
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold md:text-3xl" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                        {title || 'Recibe ofertas y lanzamientos'}
                    </h2>
                    <p className="mt-3 max-w-xl text-sm leading-7" style={{ color: theme.muted }}>
                        {description || 'Suscribete para enterarte de campanas, nuevos productos y beneficios exclusivos.'}
                    </p>
                </div>
                <form
                    className="flex flex-col gap-3 sm:flex-row"
                    onSubmit={(event) => {
                        event.preventDefault();
                    }}
                >
                    <input
                        type="email"
                        required
                        placeholder="tu@correo.com"
                        className="sf-focus-ring min-w-0 flex-1 border px-4 py-3 text-sm outline-none"
                        style={{ borderColor: theme.border, background: theme.dark ? theme.surface : '#fff', color: theme.ink, borderRadius: theme.radius }}
                    />
                    <button type="submit" className="sf-btn-press sf-focus-ring px-5 py-3 text-sm font-semibold" style={{ background: 'var(--storefront-accent)', color: theme.dark ? '#020617' : '#fff', borderRadius: theme.radius }}>
                        Suscribirme
                    </button>
                </form>
            </div>
        </Reveal>
    );
}

export function ProductThumb({
    product,
    aspect = 'aspect-[4/5]',
    index = 0,
    showQuickAdd = true,
}: {
    product: StorefrontProduct;
    aspect?: string;
    index?: number;
    showQuickAdd?: boolean;
}) {
    const theme = useThemeDefinition();
    const style = useCardStyle();
    const { addItem } = useStorefrontCart();
    const [adding, setAdding] = useState(false);
    const price = product.sale_price ?? product.price;
    const outOfStock = product.track_stock && product.stock <= 0;

    async function quickAdd(event: React.MouseEvent) {
        event.preventDefault();
        event.stopPropagation();
        if (outOfStock) {
            await storefrontError('Sin stock en la sucursal seleccionada.');
            return;
        }
        setAdding(true);
        try {
            await addItem(product, 1);
            await storefrontSuccess(`${product.name} agregado al carrito.`);
        } catch {
            await storefrontError('No se pudo agregar al carrito.');
        } finally {
            setAdding(false);
        }
    }

    return (
        <Reveal as="div" delay={Math.min(index, 8) * 45} className="sf-lift group relative overflow-hidden border" style={style}>
            <Link href={`/tienda/productos/${product.slug}`} className="sf-focus-ring block">
                <div className={`sf-img-zoom relative ${aspect}`} style={{ background: theme.surfaceAlt }}>
                    {product.image ? <img src={product.image} alt={product.name} className="h-full w-full object-cover" loading="lazy" /> : null}
                    {product.sale_price ? (
                        <span className="absolute left-3 top-3 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white" style={{ background: 'var(--storefront-accent)', borderRadius: theme.radius }}>
                            Oferta
                        </span>
                    ) : null}
                    {showQuickAdd ? (
                        <button
                            type="button"
                            onClick={(event) => void quickAdd(event)}
                            disabled={adding || outOfStock}
                            className="sf-btn-press absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-within:opacity-100 disabled:opacity-50 max-sm:opacity-100"
                            style={{ background: theme.dark ? theme.ink : '#fff', color: theme.dark ? theme.surface : theme.ink, borderRadius: theme.radius }}
                        >
                            <ShoppingBag className="size-3.5" />
                            {outOfStock ? 'Agotado' : adding ? '...' : 'Agregar'}
                        </button>
                    ) : null}
                </div>
                <div className="space-y-1 p-4">
                    <p className="text-xs uppercase tracking-[0.16em]" style={{ color: theme.muted }}>
                        {product.brand_entity?.name || product.brand || product.category?.name}
                    </p>
                    <div className="flex items-start justify-between gap-3">
                        <p className="text-base font-semibold leading-snug transition group-hover:opacity-80">{product.name}</p>
                        <div className="shrink-0 text-right">
                            {product.sale_price ? <p className="text-xs line-through" style={{ color: theme.muted }}>{money(product.price)}</p> : null}
                            <p className="text-sm font-bold" style={{ color: 'var(--storefront-accent)' }}>
                                {money(price)}
                            </p>
                        </div>
                    </div>
                </div>
            </Link>
        </Reveal>
    );
}

export function EmptyState({ title, description, href, cta }: { title: string; description: string; href: string; cta: string }) {
    const theme = useThemeDefinition();
    const style = useCardStyle();
    return (
        <div className="border border-dashed px-6 py-14 text-center" style={{ ...style, boxShadow: 'none' }}>
            <p className="text-lg font-semibold">{title}</p>
            <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: theme.muted }}>
                {description}
            </p>
            <Link href={href} className="sf-btn-press sf-focus-ring mt-6 inline-flex px-5 py-3 text-sm font-semibold" style={{ background: 'var(--storefront-accent)', color: theme.dark ? '#020617' : '#fff', borderRadius: theme.radius }}>
                {cta}
            </Link>
        </div>
    );
}

export function Panel({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
    const card = useCardStyle(style);
    return (
        <div className={`border ${className}`} style={card}>
            {children}
        </div>
    );
}
