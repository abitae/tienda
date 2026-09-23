import { Link, router } from '@inertiajs/react';
import { ChevronRight, Heart, Minus, Plus, RefreshCw, ShoppingBag, Star, Truck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductCard } from '@/storefront/components/product-card';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { defaultStorefrontPageProps } from '@/storefront/defaults';
import { storefrontError, storefrontInfo, storefrontSuccess } from '@/storefront/feedback';
import type {
    StorefrontBranchOption,
    StorefrontGateway,
    StorefrontProduct,
    StorefrontStoreInfo,
} from '@/storefront/types';

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

type ProductPageProps = {
    store: StorefrontStoreInfo;
    product: StorefrontProduct;
    relatedProducts: StorefrontProduct[];
    paymentGateways: StorefrontGateway[];
    branches: StorefrontBranchOption[];
};

export default function StorefrontProductPage({ store, product, relatedProducts, paymentGateways, branches }: ProductPageProps) {
    const Shell = useStorefrontShell();
    const { addItem } = useStorefrontCart();
    const safeRelatedProducts = relatedProducts ?? [];
    const safePaymentGateways = paymentGateways ?? defaultStorefrontPageProps.paymentGateways;
    const safeBranches = branches ?? defaultStorefrontPageProps.branches;
    const [quantity, setQuantity] = useState(1);
    const [activeImage, setActiveImage] = useState(product.gallery[0]?.url ?? product.image ?? null);
    const [adding, setAdding] = useState(false);
    const [tab, setTab] = useState<'description' | 'additional' | 'reviews'>('description');
    const currentPrice = product.sale_price ?? product.price;
    const discount =
        product.sale_price && product.price > 0
            ? Math.round(((product.price - product.sale_price) / product.price) * 100)
            : 0;
    const installment = useMemo(() => currentPrice / 3, [currentPrice]);
    const outOfStock = product.track_stock && product.stock <= 0;
    const gallery = product.gallery.length > 0
        ? product.gallery
        : [{ id: product.id, url: product.image, alt_text: product.name, is_main: true }];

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

    return (
        <Shell title={product.name} store={store} branches={safeBranches}>
            <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <Link href="/tienda" className="hover:text-[var(--storefront-accent)]">Home</Link>
                <ChevronRight className="size-3.5 opacity-50" />
                <Link href="/tienda/catalogo" className="hover:text-[var(--storefront-accent)]">Shop</Link>
                {product.category ? (
                    <>
                        <ChevronRight className="size-3.5 opacity-50" />
                        <Link href={`/tienda/catalogo?category=${product.category.slug}`} className="hover:text-[var(--storefront-accent)]">
                            {product.category.name}
                        </Link>
                    </>
                ) : null}
                <ChevronRight className="size-3.5 opacity-50" />
                <span className="line-clamp-1 font-semibold text-[var(--ecom-ink,#253d4e)]">{product.name}</span>
            </nav>

            <div className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-4 lg:grid-cols-[1fr_1fr] lg:p-6">
                <section className="space-y-4">
                    <div className="relative overflow-hidden rounded-2xl bg-[#f7f8fa]">
                        {discount > 0 ? (
                            <span className="absolute left-4 top-4 z-10 rounded bg-[var(--storefront-accent)] px-2.5 py-1 text-xs font-bold text-white">
                                -{discount}%
                            </span>
                        ) : null}
                        <div className="aspect-square">
                            {activeImage ? (
                                <img src={activeImage} alt={product.name} className="h-full w-full object-contain p-6" />
                            ) : (
                                <div className="flex h-full items-end p-8">
                                    <h1 className="text-3xl font-black text-[var(--ecom-ink,#253d4e)]">{product.name}</h1>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                        {gallery.map((image) => (
                            <button
                                key={image.id}
                                type="button"
                                onClick={() => setActiveImage(image.url ?? null)}
                                className={`overflow-hidden rounded-xl border-2 bg-[#f7f8fa] ${activeImage === image.url ? 'border-[var(--storefront-accent)]' : 'border-transparent'}`}
                            >
                                <div className="aspect-square">
                                    {image.url ? <img src={image.url} alt={image.alt_text} className="h-full w-full object-contain p-2" /> : null}
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <section className="space-y-5">
                    <div>
                        <p className="text-sm font-semibold text-[var(--storefront-accent-soft)]">
                            {product.brand_entity ? (
                                <Link href={`/tienda/marcas/${product.brand_entity.slug}`} className="hover:underline">
                                    {product.brand_entity.name}
                                </Link>
                            ) : (
                                product.brand ?? product.category?.name ?? 'Ecom'
                            )}
                        </p>
                        <h1 className="mt-2 text-3xl font-black leading-tight text-[var(--ecom-ink,#253d4e)] md:text-4xl">{product.name}</h1>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                            <div className="flex items-center gap-1 text-amber-400">
                                {Array.from({ length: 5 }).map((_, index) => (
                                    <Star key={index} className={`size-4 ${index < 4 ? 'fill-current' : 'text-slate-200'}`} />
                                ))}
                            </div>
                            <span className="text-slate-400">(65 reviews)</span>
                            <span className={`font-semibold ${outOfStock ? 'text-rose-500' : 'text-[var(--storefront-accent-soft)]'}`}>
                                {outOfStock ? 'Out of stock' : 'In Stock'}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-end gap-3 border-y border-slate-100 py-4">
                        {product.sale_price ? <p className="text-lg text-slate-400 line-through">{formatCurrency(product.price)}</p> : null}
                        <p className="text-4xl font-black text-[var(--ecom-ink,#253d4e)]">{formatCurrency(currentPrice)}</p>
                        <p className="text-sm text-slate-500">or 3 × {formatCurrency(installment)}</p>
                    </div>

                    <p className="text-sm leading-7 text-slate-600">
                        {product.short_description || product.description || 'Product detail page matching the Ecom marketplace layout.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center rounded-lg border border-slate-200">
                            <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="px-3 py-3 hover:bg-slate-50" aria-label="Decrease">
                                <Minus className="size-4" />
                            </button>
                            <span className="min-w-12 text-center text-sm font-bold">{quantity}</span>
                            <button type="button" onClick={() => setQuantity((value) => value + 1)} className="px-3 py-3 hover:bg-slate-50" aria-label="Increase">
                                <Plus className="size-4" />
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={() => void handleAddToCart()}
                            disabled={adding || outOfStock}
                            className="sf-btn-press inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--storefront-accent)] px-5 text-sm font-bold uppercase tracking-wide text-white hover:bg-[var(--ecom-navy,#0e224d)] disabled:opacity-50 sm:flex-none sm:min-w-[180px]"
                        >
                            <ShoppingBag className="size-4" />
                            {outOfStock ? 'Out of stock' : adding ? 'Adding...' : 'Add To Cart'}
                        </button>
                        <button
                            type="button"
                            onClick={() => void handleBuyNow()}
                            disabled={adding || outOfStock}
                            className="sf-btn-press inline-flex h-12 items-center justify-center rounded-lg bg-[var(--ecom-navy,#0e224d)] px-5 text-sm font-bold uppercase tracking-wide text-white hover:bg-[var(--storefront-accent)] disabled:opacity-50"
                        >
                            Buy Now
                        </button>
                        <button type="button" className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-[var(--storefront-accent)]" aria-label="Wishlist">
                            <Heart className="size-5" />
                        </button>
                        <button type="button" className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-[var(--storefront-accent)]" aria-label="Compare">
                            <RefreshCw className="size-5" />
                        </button>
                    </div>

                    <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 sm:grid-cols-2">
                        <p><span className="font-semibold text-[var(--ecom-ink,#253d4e)]">SKU:</span> {product.sku}</p>
                        <p>
                            <span className="font-semibold text-[var(--ecom-ink,#253d4e)]">Category:</span>{' '}
                            {product.category ? (
                                <Link href={`/tienda/catalogo?category=${product.category.slug}`} className="hover:text-[var(--storefront-accent)]">
                                    {product.category.name}
                                </Link>
                            ) : '—'}
                        </p>
                        <p className="inline-flex items-center gap-2 sm:col-span-2">
                            <Truck className="size-4 text-[var(--storefront-accent-soft)]" />
                            {product.requires_shipping ? 'Free shipping for orders over S/ 75.00' : 'Digital product / no shipping'}
                        </p>
                    </div>

                    {safePaymentGateways.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {safePaymentGateways.slice(0, 4).map((gateway) => (
                                <span key={gateway.code} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500">
                                    {gateway.name}
                                </span>
                            ))}
                        </div>
                    ) : null}
                </section>
            </div>

            <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex flex-wrap gap-1 border-b border-slate-100 px-4 pt-3">
                    {(
                        [
                            { key: 'description' as const, label: 'Description' },
                            { key: 'additional' as const, label: 'Additional info' },
                            { key: 'reviews' as const, label: 'Reviews (65)' },
                        ]
                    ).map((item) => (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => setTab(item.key)}
                            className={`rounded-t-lg px-4 py-3 text-sm font-bold ${tab === item.key ? 'bg-slate-50 text-[var(--storefront-accent)]' : 'text-slate-500 hover:text-[var(--ecom-ink,#253d4e)]'}`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
                <div className="p-5 text-sm leading-7 text-slate-600 md:p-6">
                    {tab === 'description' ? (
                        <p>{product.description || product.short_description || 'No description available for this product.'}</p>
                    ) : null}
                    {tab === 'additional' ? (
                        <ul className="space-y-2">
                            <li><strong className="text-[var(--ecom-ink,#253d4e)]">SKU:</strong> {product.sku}</li>
                            <li><strong className="text-[var(--ecom-ink,#253d4e)]">Stock:</strong> {product.track_stock ? product.stock : 'Made to order'}</li>
                            <li><strong className="text-[var(--ecom-ink,#253d4e)]">Brand:</strong> {product.brand_entity?.name ?? product.brand ?? '—'}</li>
                            <li><strong className="text-[var(--ecom-ink,#253d4e)]">Shipping:</strong> {product.requires_shipping ? 'Yes' : 'No'}</li>
                        </ul>
                    ) : null}
                    {tab === 'reviews' ? (
                        <p>Customer reviews UI placeholder — connect reviews when available. Average rating 4.8 / 5 based on demo data.</p>
                    ) : null}
                </div>
            </section>

            {safeRelatedProducts.length > 0 ? (
                <section className="mt-10 space-y-5">
                    <div className="flex items-end justify-between">
                        <h2 className="text-2xl font-black text-[var(--ecom-ink,#253d4e)]">Related products</h2>
                        <Link href="/tienda/catalogo" className="text-sm font-bold text-[var(--storefront-accent)]">View all</Link>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {safeRelatedProducts.slice(0, 4).map((item) => (
                            <ProductCard key={item.id} product={item} compact />
                        ))}
                    </div>
                </section>
            ) : null}
        </Shell>
    );
}
