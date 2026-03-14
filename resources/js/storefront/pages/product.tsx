import { Link, router } from '@inertiajs/react';
import { Minus, Plus, ShoppingBag, Truck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/storefront/components/product-card';
import { StorefrontShell } from '@/storefront/components/storefront-shell';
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
    const { addItem } = useStorefrontCart();
    const safeRelatedProducts = relatedProducts ?? [];
    const safePaymentGateways = paymentGateways ?? defaultStorefrontPageProps.paymentGateways;
    const safeBranches = branches ?? defaultStorefrontPageProps.branches;
    const [quantity, setQuantity] = useState(1);
    const [activeImage, setActiveImage] = useState(product.gallery[0]?.url ?? product.image ?? null);
    const [adding, setAdding] = useState(false);
    const currentPrice = product.sale_price ?? product.price;
    const installment = useMemo(() => currentPrice / 3, [currentPrice]);
    const outOfStock = product.track_stock && product.stock <= 0;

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
        <StorefrontShell title={product.name} store={store} branches={safeBranches}>
            <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr]">
                <section className="space-y-5">
                    <div className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-[0_30px_110px_-44px_rgba(15,23,42,0.34)]">
                        <div className="aspect-square bg-[linear-gradient(135deg,#fef3c7_0%,#fff7ed_52%,#dbeafe_100%)]">
                            {activeImage ? (
                                <img src={activeImage} alt={product.name} className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full items-end p-8">
                                    <div>
                                        <p className="text-sm uppercase tracking-[0.28em] text-slate-500">{product.category?.name ?? 'Producto'}</p>
                                        <h1 className="mt-3 text-4xl font-semibold text-slate-950">{product.name}</h1>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                        {(product.gallery.length > 0 ? product.gallery : [{ id: product.id, url: product.image, alt_text: product.name, is_main: true }]).map((image) => (
                            <button
                                key={image.id}
                                type="button"
                                onClick={() => setActiveImage(image.url ?? null)}
                                className="overflow-hidden rounded-[1.25rem] border border-slate-200 bg-white"
                            >
                                <div className="aspect-square bg-[linear-gradient(135deg,#fef3c7_0%,#fff7ed_52%,#dbeafe_100%)]">
                                    {image.url ? (
                                        <img src={image.url} alt={image.alt_text} className="h-full w-full object-cover" />
                                    ) : null}
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <section className="space-y-6">
                    <div className="rounded-[2.5rem] border border-slate-200 bg-white/90 p-7 shadow-[0_30px_110px_-44px_rgba(15,23,42,0.34)]">
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                            {product.brand_entity ? (
                                <Link href={`/tienda/marcas/${product.brand_entity.slug}`} className="hover:text-slate-700">
                                    {product.brand_entity.name}
                                </Link>
                            ) : (
                                product.brand ?? product.category?.name ?? 'Coleccion'
                            )}
                        </p>
                        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">{product.name}</h1>
                        <p className="mt-4 text-base leading-7 text-slate-600">
                            {product.description || product.short_description || 'Ficha de producto pensada para explicar valor, despejar dudas y empujar la conversion.'}
                        </p>
                        <div className="mt-6 flex items-end gap-3">
                            {product.sale_price ? (
                                <p className="text-lg text-slate-400 line-through">{formatCurrency(product.price)}</p>
                            ) : null}
                            <p className="text-4xl font-semibold text-slate-950">{formatCurrency(currentPrice)}</p>
                        </div>
                            <p className="mt-2 text-sm text-slate-500">o 3 cuotas aproximadas de {formatCurrency(installment)}</p>

                        <div className="mt-7 grid gap-4 rounded-[2rem] bg-slate-50 p-5">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-600">Cantidad</span>
                                <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1">
                                    <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="rounded-full p-2 hover:bg-slate-100">
                                        <Minus className="size-4" />
                                    </button>
                                    <span className="min-w-10 text-center text-sm font-semibold">{quantity}</span>
                                    <button type="button" onClick={() => setQuantity((value) => value + 1)} className="rounded-full p-2 hover:bg-slate-100">
                                        <Plus className="size-4" />
                                    </button>
                                </div>
                            </div>
                            <Button
                                type="button"
                                onClick={() => void handleAddToCart()}
                                disabled={adding || outOfStock}
                                className="h-12 rounded-full bg-slate-950 text-white hover:bg-slate-800"
                            >
                                <ShoppingBag className="mr-2 size-4" />
                                {outOfStock ? 'Sin stock disponible' : adding ? 'Agregando...' : 'Agregar al carrito'}
                            </Button>
                            <Button type="button" variant="outline" className="h-12 rounded-full" onClick={() => void handleBuyNow()} disabled={adding || outOfStock}>
                                Comprar ahora
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-5">
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Disponibilidad</p>
                            <p className="mt-3 text-lg font-semibold text-slate-950">{product.track_stock ? `${product.stock} unidades listas` : 'Disponible por pedido'}</p>
                            <p className="mt-2 text-sm text-slate-600">SKU {product.sku}</p>
                        </div>
                        <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-5">
                            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-slate-400">
                                <Truck className="size-4" />
                                Logistica
                            </p>
                            <p className="mt-3 text-lg font-semibold text-slate-950">{product.requires_shipping ? 'Envio o recojo disponible' : 'Producto digital o sin despacho'}</p>
                            <p className="mt-2 text-sm text-slate-600">La guia de remision puede emitirse desde el flujo operativo cuando aplique.</p>
                        </div>
                    </div>

                    <div className="rounded-[2rem] border border-slate-200 bg-slate-950 p-6 text-white">
                        <p className="text-xs uppercase tracking-[0.28em] text-white/55">Pasarelas sugeridas</p>
                        <div className="mt-4 grid gap-3">
                            {safePaymentGateways.slice(0, 3).map((gateway) => (
                                <div key={gateway.code} className="rounded-2xl border border-white/10 bg-white/6 p-4">
                                    <p className="font-medium">{gateway.name}</p>
                                    <p className="mt-1 text-sm text-white/70">{gateway.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>

            <section className="mt-14 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Sigue explorando</p>
                        <h2 className="mt-2 text-3xl font-semibold text-slate-950">Productos relacionados</h2>
                    </div>
                    <Link href="/tienda" className="text-sm font-semibold text-slate-900">Volver a la tienda</Link>
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {safeRelatedProducts.map((item) => (
                        <ProductCard key={item.id} product={item} />
                    ))}
                </div>
            </section>
        </StorefrontShell>
    );
}
