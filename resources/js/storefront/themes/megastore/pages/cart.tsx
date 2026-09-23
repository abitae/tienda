import { Link } from '@inertiajs/react';
import { ChevronRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { ProductCard } from '@/storefront/components/product-card';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { defaultStorefrontPageProps } from '@/storefront/defaults';
import { storefrontConfirm, storefrontError, storefrontSuccess, storefrontValidation } from '@/storefront/feedback';
import type {
    StorefrontBranchOption,
    StorefrontGateway,
    StorefrontProduct,
    StorefrontStoreInfo,
} from '@/storefront/types';

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

type CartPageProps = {
    store: StorefrontStoreInfo;
    recommendedProducts: StorefrontProduct[];
    paymentGateways: StorefrontGateway[];
    branches: StorefrontBranchOption[];
};

export default function StorefrontCartPage({ store, recommendedProducts, paymentGateways, branches }: CartPageProps) {
    const Shell = useStorefrontShell();
    const { items, subtotal, updateQuantity, removeItem, clearCart } = useStorefrontCart();
    const safeRecommendedProducts = recommendedProducts ?? [];
    const safePaymentGateways = paymentGateways ?? defaultStorefrontPageProps.paymentGateways;
    const safeBranches = branches ?? defaultStorefrontPageProps.branches;
    const shipping = items.length > 0 ? 14.9 : 0;
    const total = subtotal + shipping;

    async function handleQuantity(itemId: number, nextQuantity: number, maxQuantity?: number) {
        if (nextQuantity < 1) {
            await handleRemove(itemId);
            return;
        }
        if (typeof maxQuantity === 'number' && nextQuantity > maxQuantity) {
            await storefrontValidation(`Solo hay ${maxQuantity} unidades disponibles en la sucursal seleccionada.`, 'Stock insuficiente');
            return;
        }
        try {
            await updateQuantity(itemId, nextQuantity);
        } catch {
            await storefrontError('No se pudo actualizar la cantidad del producto.');
        }
    }

    async function handleRemove(itemId: number) {
        const confirmed = await storefrontConfirm('El producto sera retirado del carrito.', 'Quitar producto', 'Eliminar producto');
        if (!confirmed) return;
        try {
            await removeItem(itemId);
            await storefrontSuccess('El producto fue retirado del carrito.');
        } catch {
            await storefrontError('No se pudo quitar el producto.');
        }
    }

    async function handleClearCart() {
        const confirmed = await storefrontConfirm('Se eliminaran todos los productos del carrito.', 'Vaciar carrito', 'Vaciar carrito');
        if (!confirmed) return;
        try {
            await clearCart();
            await storefrontSuccess('El carrito fue vaciado.');
        } catch {
            await storefrontError('No se pudo vaciar el carrito.');
        }
    }

    return (
        <Shell title="Shop Cart" store={store} branches={safeBranches}>
            <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <Link href="/tienda" className="hover:text-[var(--storefront-accent)]">Home</Link>
                <ChevronRight className="size-3.5 opacity-50" />
                <Link href="/tienda/catalogo" className="hover:text-[var(--storefront-accent)]">Shop</Link>
                <ChevronRight className="size-3.5 opacity-50" />
                <span className="font-semibold text-[var(--ecom-ink,#253d4e)]">Cart</span>
            </nav>

            <div className="mb-6">
                <h1 className="text-3xl font-black text-[var(--ecom-ink,#253d4e)]">Your Cart</h1>
                <p className="mt-1 text-sm text-slate-500">{items.length} items in your cart</p>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    {items.length === 0 ? (
                        <div className="p-12 text-center">
                            <ShoppingBag className="mx-auto size-10 text-slate-300" />
                            <p className="mt-4 text-lg font-bold text-[var(--ecom-ink,#253d4e)]">Your cart is empty</p>
                            <p className="mt-2 text-sm text-slate-500">Explore the catalog and add products to continue.</p>
                            <Link href="/tienda/catalogo" className="mt-6 inline-flex rounded-lg bg-[var(--ecom-navy,#0e224d)] px-5 py-3 text-sm font-bold text-white">
                                Continue Shopping
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="hidden grid-cols-[1.4fr_0.4fr_0.5fr_0.4fr_40px] gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500 md:grid">
                                <span>Product</span>
                                <span>Price</span>
                                <span>Quantity</span>
                                <span>Subtotal</span>
                                <span />
                            </div>
                            <div className="divide-y divide-slate-100">
                                {items.map((item) => (
                                    <article key={item.productId} className="grid gap-4 px-4 py-4 md:grid-cols-[1.4fr_0.4fr_0.5fr_0.4fr_40px] md:items-center md:px-5">
                                        <div className="flex gap-3">
                                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#f7f8fa]">
                                                {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" /> : null}
                                            </div>
                                            <div>
                                                <Link href={`/tienda/productos/${item.slug}`} className="text-sm font-bold text-[var(--ecom-ink,#253d4e)] hover:text-[var(--storefront-accent)]">
                                                    {item.name}
                                                </Link>
                                                <p className="mt-1 text-xs text-slate-400">SKU item</p>
                                            </div>
                                        </div>
                                        <p className="text-sm font-semibold text-[var(--ecom-ink,#253d4e)]">{formatCurrency(item.price)}</p>
                                        <div className="inline-flex w-fit items-center rounded-lg border border-slate-200">
                                            <button type="button" onClick={() => void handleQuantity(item.id, item.quantity - 1, item.maxQuantity)} className="px-3 py-2 hover:bg-slate-50">
                                                <Minus className="size-3.5" />
                                            </button>
                                            <span className="min-w-8 text-center text-sm font-bold">{item.quantity}</span>
                                            <button type="button" onClick={() => void handleQuantity(item.id, item.quantity + 1, item.maxQuantity)} className="px-3 py-2 hover:bg-slate-50">
                                                <Plus className="size-3.5" />
                                            </button>
                                        </div>
                                        <p className="text-sm font-black text-[var(--ecom-ink,#253d4e)]">{formatCurrency(item.price * item.quantity)}</p>
                                        <button type="button" onClick={() => void handleRemove(item.id)} className="inline-flex size-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove">
                                            <Trash2 className="size-4" />
                                        </button>
                                    </article>
                                ))}
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
                                <Link href="/tienda/catalogo" className="text-sm font-bold text-[var(--storefront-accent)]">
                                    ← Continue Shopping
                                </Link>
                                <button type="button" onClick={() => void handleClearCart()} className="text-sm font-semibold text-slate-500 hover:text-rose-600">
                                    Clear cart
                                </button>
                            </div>
                        </>
                    )}
                </section>

                <aside className="space-y-5">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <h2 className="text-lg font-black text-[var(--ecom-ink,#253d4e)]">Cart Totals</h2>
                        <div className="mt-4 space-y-3 text-sm">
                            <div className="flex items-center justify-between text-slate-600">
                                <span>Subtotal</span>
                                <span className="font-semibold text-[var(--ecom-ink,#253d4e)]">{formatCurrency(subtotal)}</span>
                            </div>
                            <div className="flex items-center justify-between text-slate-600">
                                <span>Shipping</span>
                                <span className="font-semibold text-[var(--ecom-ink,#253d4e)]">{formatCurrency(shipping)}</span>
                            </div>
                            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-black text-[var(--ecom-ink,#253d4e)]">
                                <span>Total</span>
                                <span>{formatCurrency(total)}</span>
                            </div>
                        </div>
                        <Link
                            href="/tienda/checkout"
                            className={`sf-btn-press mt-5 flex h-12 items-center justify-center rounded-lg text-sm font-bold uppercase tracking-wide text-white ${items.length === 0 ? 'pointer-events-none bg-slate-300' : 'bg-[var(--storefront-accent)] hover:bg-[var(--ecom-navy,#0e224d)]'}`}
                        >
                            Proceed To Checkout
                        </Link>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <h2 className="text-lg font-black text-[var(--ecom-ink,#253d4e)]">Calculate Shipping</h2>
                        <p className="mt-2 text-sm text-slate-500">Flat rate shipping estimate for demo checkout.</p>
                        <div className="mt-4 space-y-2 text-sm text-slate-600">
                            {safePaymentGateways.slice(0, 3).map((gateway) => (
                                <p key={gateway.code} className="rounded-lg bg-slate-50 px-3 py-2">{gateway.name}</p>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>

            {safeRecommendedProducts.length > 0 ? (
                <section className="mt-10 space-y-5">
                    <h2 className="text-2xl font-black text-[var(--ecom-ink,#253d4e)]">You may also like</h2>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {safeRecommendedProducts.slice(0, 4).map((product) => (
                            <ProductCard key={product.id} product={product} compact />
                        ))}
                    </div>
                </section>
            ) : null}
        </Shell>
    );
}
