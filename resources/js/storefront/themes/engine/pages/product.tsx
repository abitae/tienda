import { Link, router } from '@inertiajs/react';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { defaultStorefrontPageProps } from '@/storefront/defaults';
import { storefrontError, storefrontInfo, storefrontSuccess } from '@/storefront/feedback';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useThemeDefinition } from '@/storefront/themes/engine/use-theme';
import type { StorefrontBranchOption, StorefrontGateway, StorefrontProduct, StorefrontStoreInfo } from '@/storefront/types';

type ProductPageProps = {
    store: StorefrontStoreInfo;
    product: StorefrontProduct;
    relatedProducts: StorefrontProduct[];
    paymentGateways: StorefrontGateway[];
    branches: StorefrontBranchOption[];
};

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

export default function ThemedProduct({ store, product, relatedProducts, paymentGateways, branches }: ProductPageProps) {
    const Shell = useStorefrontShell();
    const theme = useThemeDefinition();
    const { addItem } = useStorefrontCart();
    const [quantity, setQuantity] = useState(1);
    const [activeImage, setActiveImage] = useState(product.gallery[0]?.url ?? product.image ?? null);
    const [adding, setAdding] = useState(false);
    const currentPrice = product.sale_price ?? product.price;
    const outOfStock = product.track_stock && product.stock <= 0;
    const gallery = product.gallery.length > 0 ? product.gallery : [{ id: product.id, url: product.image, alt_text: product.name, is_main: true }];
    const safeRelated = relatedProducts ?? [];
    const safeGateways = paymentGateways ?? defaultStorefrontPageProps.paymentGateways;
    const safeBranches = branches ?? defaultStorefrontPageProps.branches;
    const cardRadius = theme.radius === '999px' ? '1.5rem' : theme.radius;

    async function handleAddToCart() {
        if (outOfStock) {
            await storefrontError('Este producto no tiene stock disponible en la sucursal seleccionada.');
            return;
        }
        setAdding(true);
        try {
            await addItem(product, quantity);
            await storefrontSuccess(`${product.name} fue agregado al carrito.`, 'Producto agregado');
        } catch {
            await storefrontError('No se pudo agregar el producto al carrito.');
        } finally {
            setAdding(false);
        }
    }

    async function handleBuyNow() {
        if (outOfStock) {
            await storefrontError('Este producto no tiene stock disponible en la sucursal seleccionada.');
            return;
        }
        setAdding(true);
        try {
            await addItem(product, quantity);
            await storefrontInfo('Te llevaremos al checkout para finalizar la compra.', 'Producto listo para comprar');
            router.visit('/tienda/checkout');
        } catch {
            await storefrontError('No se pudo preparar la compra inmediata.');
        } finally {
            setAdding(false);
        }
    }

    const buyBox = (
        <div className="space-y-5 border p-6" style={{ borderColor: theme.border, background: theme.card, borderRadius: cardRadius }}>
            <div>
                <p className="text-xs uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
                    {product.brand_entity?.name || product.brand || product.category?.name}
                </p>
                <h1 className="mt-2 text-3xl font-semibold md:text-4xl" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                    {product.name}
                </h1>
                <p className="mt-4 text-2xl font-bold" style={{ color: 'var(--storefront-accent)' }}>
                    {formatCurrency(currentPrice)}
                    {product.sale_price ? <span className="ml-3 text-base line-through" style={{ color: theme.muted }}>{formatCurrency(product.price)}</span> : null}
                </p>
            </div>
            {product.short_description ? <p className="text-sm leading-7" style={{ color: theme.muted }}>{product.short_description}</p> : null}
            <div className="flex items-center gap-3">
                <button type="button" aria-label="Disminuir cantidad" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="sf-btn-press sf-focus-ring border p-2" style={{ borderColor: theme.border, borderRadius: theme.radius }}>
                    <Minus className="size-4" />
                </button>
                <span className="min-w-8 text-center font-semibold" aria-live="polite">{quantity}</span>
                <button type="button" aria-label="Aumentar cantidad" onClick={() => setQuantity((value) => value + 1)} className="sf-btn-press sf-focus-ring border p-2" style={{ borderColor: theme.border, borderRadius: theme.radius }}>
                    <Plus className="size-4" />
                </button>
            </div>
            <div className="flex flex-col gap-3">
                <button type="button" disabled={adding || outOfStock} onClick={() => void handleAddToCart()} className="sf-btn-press sf-focus-ring px-5 py-3 text-sm font-semibold disabled:opacity-50" style={{ background: 'var(--storefront-accent)', color: theme.dark ? '#020617' : '#fff', borderRadius: theme.radius }}>
                    {outOfStock ? 'Sin stock' : adding ? 'Agregando...' : 'Agregar al carrito'}
                </button>
                <button type="button" disabled={adding || outOfStock} onClick={() => void handleBuyNow()} className="sf-btn-press sf-focus-ring border px-5 py-3 text-sm font-semibold disabled:opacity-50" style={{ borderColor: theme.border, borderRadius: theme.radius }}>
                    Comprar ahora
                </button>
            </div>
            {safeGateways.length > 0 ? (
                <div className="border-t pt-4 text-xs" style={{ borderColor: theme.border, color: theme.muted }}>
                    Pagos: {safeGateways.map((gateway) => gateway.name).join(' · ')}
                </div>
            ) : null}
        </div>
    );

    return (
        <Shell title={product.name} store={store} branches={safeBranches}>
            <div className={theme.product === 'immersive' ? 'space-y-8' : 'grid gap-8 lg:grid-cols-[1.05fr_0.95fr]'}>
                <section className="space-y-4">
                    <div className="sf-img-zoom overflow-hidden border" style={{ borderColor: theme.border, background: theme.surfaceAlt, borderRadius: cardRadius, minHeight: theme.product === 'immersive' ? '70vh' : undefined }}>
                        <div className={theme.product === 'immersive' ? 'aspect-[16/10]' : 'aspect-square'}>
                            {activeImage ? <img src={activeImage} alt={product.name} className="h-full w-full object-cover" /> : null}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                        {gallery.map((image) => (
                            <button
                                key={image.id}
                                type="button"
                                onClick={() => setActiveImage(image.url)}
                                className="sf-focus-ring overflow-hidden border transition"
                                style={{ borderColor: activeImage === image.url ? 'var(--storefront-accent)' : theme.border, borderRadius: theme.radius, transform: activeImage === image.url ? 'scale(1.02)' : undefined }}
                            >
                                {image.url ? <img src={image.url} alt={image.alt_text} className="aspect-square w-full object-cover" /> : null}
                            </button>
                        ))}
                    </div>
                </section>
                <div className={theme.product === 'immersive' ? 'mx-auto max-w-xl' : undefined}>
                    <div className="sf-sticky-buy lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                        {buyBox}
                    </div>
                </div>
            </div>

            {product.description ? (
                <section className="mt-10 border p-6" style={{ borderColor: theme.border, background: theme.card, borderRadius: cardRadius }}>
                    <h2 className="text-xl font-semibold">Detalle</h2>
                    <p className="mt-3 whitespace-pre-line text-sm leading-7" style={{ color: theme.muted }}>
                        {product.description}
                    </p>
                </section>
            ) : null}

            {safeRelated.length > 0 ? (
                <section className="mt-10">
                    <h2 className="text-2xl font-semibold">Tambien te puede interesar</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {safeRelated.slice(0, 4).map((item) => (
                            <Link key={item.id} href={`/tienda/productos/${item.slug}`} className="overflow-hidden border" style={{ borderColor: theme.border, background: theme.card, borderRadius: cardRadius }}>
                                <div className="aspect-square" style={{ background: theme.surfaceAlt }}>
                                    {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-cover" /> : null}
                                </div>
                                <div className="p-3">
                                    <p className="text-sm font-semibold">{item.name}</p>
                                    <p className="mt-1 text-sm" style={{ color: 'var(--storefront-accent)' }}>
                                        {formatCurrency(item.sale_price ?? item.price)}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            ) : null}
        </Shell>
    );
}
