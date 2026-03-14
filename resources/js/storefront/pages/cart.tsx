import { Link } from '@inertiajs/react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/storefront/components/product-card';
import { StorefrontShell } from '@/storefront/components/storefront-shell';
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
    const { items, subtotal, updateQuantity, removeItem, clearCart } = useStorefrontCart();
    const safeRecommendedProducts = recommendedProducts ?? [];
    const safePaymentGateways = paymentGateways ?? defaultStorefrontPageProps.paymentGateways;
    const safeBranches = branches ?? defaultStorefrontPageProps.branches;
    const shipping = items.length > 0 ? 14.90 : 0;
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

        if (!confirmed) {
            return;
        }

        try {
            await removeItem(itemId);
            await storefrontSuccess('El producto fue retirado del carrito.');
        } catch {
            await storefrontError('No se pudo quitar el producto.');
        }
    }

    async function handleClearCart() {
        const confirmed = await storefrontConfirm('Se eliminaran todos los productos del carrito.', 'Vaciar carrito', 'Vaciar carrito');

        if (!confirmed) {
            return;
        }

        try {
            await clearCart();
            await storefrontSuccess('El carrito fue vaciado.');
        } catch {
            await storefrontError('No se pudo vaciar el carrito.');
        }
    }

    return (
        <StorefrontShell title="Carrito" store={store} branches={safeBranches}>
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                <section className="space-y-5">
                    <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Tu seleccion</p>
                        <h1 className="mt-2 text-4xl font-semibold text-slate-950">Carrito de compra</h1>
                    </div>

                    {items.length === 0 ? (
                        <div className="rounded-[2.5rem] border border-dashed border-slate-300 bg-white/70 p-10 text-center">
                            <ShoppingBag className="mx-auto size-10 text-slate-400" />
                            <p className="mt-4 text-lg font-semibold text-slate-950">Tu carrito esta vacio</p>
                            <p className="mt-2 text-sm text-slate-600">Explora el catalogo y agrega productos para continuar.</p>
                            <Button asChild className="mt-6 rounded-full bg-slate-950 text-white hover:bg-slate-800">
                                <Link href="/tienda">Ir a la tienda</Link>
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {items.map((item) => (
                                <article key={item.productId} className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_20px_70px_-36px_rgba(15,23,42,0.25)] sm:flex-row">
                                    <div className="h-32 w-full overflow-hidden rounded-[1.5rem] bg-[linear-gradient(135deg,#fef3c7_0%,#fff7ed_52%,#dbeafe_100%)] sm:w-32">
                                        {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-cover" /> : null}
                                    </div>
                                    <div className="flex flex-1 flex-col justify-between gap-4">
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                            <div>
                                                <Link href={`/tienda/productos/${item.slug}`} className="text-lg font-semibold text-slate-950 hover:text-slate-700">
                                                    {item.name}
                                                </Link>
                                                <p className="mt-1 text-sm text-slate-500">Precio unitario {formatCurrency(item.price)}</p>
                                            </div>
                                            <button type="button" onClick={() => void handleRemove(item.id)} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-rose-600">
                                                <Trash2 className="size-4" />
                                                Quitar
                                            </button>
                                        </div>
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1">
                                                <button type="button" onClick={() => void handleQuantity(item.id, item.quantity - 1, item.maxQuantity)} className="rounded-full p-2 hover:bg-white">
                                                    <Minus className="size-4" />
                                                </button>
                                                <span className="min-w-10 text-center text-sm font-semibold">{item.quantity}</span>
                                                <button type="button" onClick={() => void handleQuantity(item.id, item.quantity + 1, item.maxQuantity)} className="rounded-full p-2 hover:bg-white">
                                                    <Plus className="size-4" />
                                                </button>
                                            </div>
                                            <p className="text-xl font-semibold text-slate-950">
                                                {formatCurrency(item.price * item.quantity)}
                                            </p>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <aside className="space-y-5">
                    <div className="rounded-[2.5rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-[0_30px_100px_-46px_rgba(15,23,42,0.82)]">
                        <p className="text-xs uppercase tracking-[0.28em] text-white/55">Resumen</p>
                        <div className="mt-6 space-y-3 text-sm">
                            <div className="flex items-center justify-between text-white/78">
                                <span>Subtotal</span>
                                <span>{formatCurrency(subtotal)}</span>
                            </div>
                            <div className="flex items-center justify-between text-white/78">
                                <span>Envio estimado</span>
                                <span>{formatCurrency(shipping)}</span>
                            </div>
                            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-base font-semibold">
                                <span>Total</span>
                                <span>{formatCurrency(total)}</span>
                            </div>
                        </div>
                        <Button asChild className="mt-6 h-12 w-full rounded-full bg-white text-slate-950 hover:bg-white/92">
                            <Link href="/tienda/checkout">Continuar al checkout</Link>
                        </Button>
                        {items.length > 0 ? (
                            <Button type="button" variant="ghost" onClick={() => void handleClearCart()} className="mt-3 w-full text-white hover:bg-white/10 hover:text-white">
                                Vaciar carrito
                            </Button>
                        ) : null}
                    </div>

                    <div className="rounded-[2rem] border border-slate-200 bg-white p-5">
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Pasarelas</p>
                        <div className="mt-4 space-y-3">
                            {safePaymentGateways.length > 0 ? safePaymentGateways.map((gateway) => (
                                <div key={gateway.code} className="rounded-2xl bg-slate-50 p-4">
                                    <p className="font-medium text-slate-950">{gateway.name}</p>
                                    <p className="mt-1 text-sm text-slate-600">{gateway.description}</p>
                                </div>
                            )) : (
                                <div className="rounded-2xl bg-slate-50 p-4">
                                    <p className="font-medium text-slate-950">Pasarelas disponibles al checkout</p>
                                    <p className="mt-1 text-sm text-slate-600">El listado de metodos de pago se mostrara cuando el pedido llegue al checkout.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </aside>
            </div>

            <section className="mt-14 space-y-6">
                <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-slate-400">No te detengas</p>
                    <h2 className="mt-2 text-3xl font-semibold text-slate-950">Tambien puede interesarte</h2>
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {safeRecommendedProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>
        </StorefrontShell>
    );
}
