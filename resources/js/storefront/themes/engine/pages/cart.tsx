import { Link } from '@inertiajs/react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { defaultStorefrontPageProps } from '@/storefront/defaults';
import { storefrontConfirm, storefrontError, storefrontSuccess, storefrontValidation } from '@/storefront/feedback';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useThemeDefinition } from '@/storefront/themes/engine/use-theme';
import type { StorefrontBranchOption, StorefrontGateway, StorefrontProduct, StorefrontStoreInfo } from '@/storefront/types';

type CartPageProps = {
    store: StorefrontStoreInfo;
    recommendedProducts: StorefrontProduct[];
    paymentGateways: StorefrontGateway[];
    branches: StorefrontBranchOption[];
};

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

export default function ThemedCart({ store, recommendedProducts, paymentGateways, branches }: CartPageProps) {
    const Shell = useStorefrontShell();
    const theme = useThemeDefinition();
    const { items, subtotal, updateQuantity, removeItem, clearCart } = useStorefrontCart();
    const safeRecommended = recommendedProducts ?? [];
    const safeGateways = paymentGateways ?? defaultStorefrontPageProps.paymentGateways;
    const safeBranches = branches ?? defaultStorefrontPageProps.branches;
    const shipping = items.length > 0 ? 14.9 : 0;
    const total = subtotal + shipping;
    const radius = theme.radius === '999px' ? '1.25rem' : theme.radius;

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
            await storefrontSuccess('Producto eliminado del carrito.');
        } catch {
            await storefrontError('No se pudo eliminar el producto.');
        }
    }

    async function handleClear() {
        const confirmed = await storefrontConfirm('Se vaciara todo el carrito.', 'Vaciar carrito', 'Vaciar');
        if (!confirmed) return;
        try {
            await clearCart();
            await storefrontSuccess('Carrito vaciado.');
        } catch {
            await storefrontError('No se pudo vaciar el carrito.');
        }
    }

    return (
        <Shell title="Carrito" store={store} branches={safeBranches}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
                        Bolsa
                    </p>
                    <h1 className="mt-2 text-4xl font-semibold" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                        Tu carrito
                    </h1>
                </div>
                {items.length > 0 ? (
                    <button type="button" onClick={() => void handleClear()} className="text-sm" style={{ color: theme.muted }}>
                        Vaciar carrito
                    </button>
                ) : null}
            </div>

            {items.length === 0 ? (
                <div className="border p-10 text-center" style={{ borderColor: theme.border, background: theme.card, borderRadius: radius }}>
                    <p className="text-lg font-semibold">Tu carrito esta vacio</p>
                    <Link href="/tienda/catalogo" className="mt-5 inline-flex px-5 py-3 text-sm font-semibold" style={{ background: 'var(--storefront-accent)', color: theme.dark ? '#020617' : '#fff', borderRadius: theme.radius }}>
                        Ir al catalogo
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="space-y-4">
                        {items.map((item) => (
                            <div key={item.id} className="grid gap-4 border p-4 sm:grid-cols-[6rem_1fr_auto]" style={{ borderColor: theme.border, background: theme.card, borderRadius: radius }}>
                                <div className="aspect-square overflow-hidden" style={{ background: theme.surfaceAlt, borderRadius: theme.radius }}>
                                    {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-cover" /> : null}
                                </div>
                                <div>
                                    <Link href={`/tienda/productos/${item.slug}`} className="font-semibold">
                                        {item.name}
                                    </Link>
                                    <p className="mt-1 text-sm" style={{ color: theme.muted }}>
                                        {formatCurrency(item.price)}
                                    </p>
                                    <div className="mt-3 flex items-center gap-3">
                                        <button type="button" onClick={() => void handleQuantity(item.id, item.quantity - 1, item.maxQuantity)} className="border p-1.5" style={{ borderColor: theme.border, borderRadius: theme.radius }}>
                                            <Minus className="size-3.5" />
                                        </button>
                                        <span className="min-w-6 text-center text-sm font-semibold">{item.quantity}</span>
                                        <button type="button" onClick={() => void handleQuantity(item.id, item.quantity + 1, item.maxQuantity)} className="border p-1.5" style={{ borderColor: theme.border, borderRadius: theme.radius }}>
                                            <Plus className="size-3.5" />
                                        </button>
                                        <button type="button" onClick={() => void handleRemove(item.id)} className="ml-2 text-sm" style={{ color: theme.muted }}>
                                            <Trash2 className="size-4" />
                                        </button>
                                    </div>
                                </div>
                                <p className="text-right font-semibold">{formatCurrency(item.price * item.quantity)}</p>
                            </div>
                        ))}
                    </div>
                    <aside className="h-fit border p-6" style={{ borderColor: theme.border, background: theme.card, borderRadius: radius }}>
                        <h2 className="text-xl font-semibold">Resumen</h2>
                        <div className="mt-4 space-y-2 text-sm">
                            <div className="flex justify-between"><span style={{ color: theme.muted }}>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                            <div className="flex justify-between"><span style={{ color: theme.muted }}>Envio estimado</span><span>{formatCurrency(shipping)}</span></div>
                            <div className="flex justify-between border-t pt-3 text-base font-semibold" style={{ borderColor: theme.border }}>
                                <span>Total</span>
                                <span style={{ color: 'var(--storefront-accent)' }}>{formatCurrency(total)}</span>
                            </div>
                        </div>
                        {safeGateways.length > 0 ? (
                            <p className="mt-4 text-xs" style={{ color: theme.muted }}>
                                Pagos: {safeGateways.map((gateway) => gateway.name).join(' · ')}
                            </p>
                        ) : null}
                        <Link href="/tienda/checkout" className="sf-btn-press sf-focus-ring mt-6 flex w-full items-center justify-center px-5 py-3 text-sm font-semibold" style={{ background: 'var(--storefront-accent)', color: theme.dark ? '#020617' : '#fff', borderRadius: theme.radius }}>
                            Continuar al checkout
                        </Link>
                    </aside>
                </div>
            )}

            {safeRecommended.length > 0 ? (
                <section className="mt-12">
                    <h2 className="text-2xl font-semibold">Recomendados</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {safeRecommended.slice(0, 4).map((product) => (
                            <Link key={product.id} href={`/tienda/productos/${product.slug}`} className="overflow-hidden border" style={{ borderColor: theme.border, background: theme.card, borderRadius: radius }}>
                                <div className="aspect-square" style={{ background: theme.surfaceAlt }}>
                                    {product.image ? <img src={product.image} alt={product.name} className="h-full w-full object-cover" /> : null}
                                </div>
                                <div className="p-3">
                                    <p className="text-sm font-semibold">{product.name}</p>
                                    <p className="mt-1 text-sm" style={{ color: 'var(--storefront-accent)' }}>{formatCurrency(product.sale_price ?? product.price)}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            ) : null}
        </Shell>
    );
}
