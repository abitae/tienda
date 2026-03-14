import { Link } from '@inertiajs/react';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { storefrontError, storefrontSuccess } from '@/storefront/feedback';
import type { StorefrontProduct } from '@/storefront/types';

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

type ProductCardProps = {
    product: StorefrontProduct;
};

export function ProductCard({ product }: ProductCardProps) {
    const { addItem } = useStorefrontCart();
    const [adding, setAdding] = useState(false);
    const currentPrice = product.sale_price ?? product.price;
    const outOfStock = product.track_stock && product.stock <= 0;

    async function handleAdd() {
        if (outOfStock) {
            await storefrontError('Este producto no tiene stock disponible en la sucursal seleccionada.');

            return;
        }

        setAdding(true);

        try {
            await addItem(product, 1);
            await storefrontSuccess(`${product.name} fue agregado al carrito.`, 'Producto agregado');
        } catch {
            await storefrontError('No se pudo agregar el producto al carrito.');
        } finally {
            setAdding(false);
        }
    }

    return (
        <article className="group overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/85 shadow-[0_24px_70px_-34px_rgba(15,23,42,0.35)] transition hover:-translate-y-1 hover:shadow-[0_30px_90px_-36px_rgba(15,23,42,0.42)]">
            <Link href={`/tienda/productos/${product.slug}`} className="block">
                <div className="relative aspect-[4/3] overflow-hidden bg-[linear-gradient(135deg,#fef3c7_0%,#fff7ed_46%,#e0f2fe_100%)]">
                    {product.image ? (
                        <img
                            src={product.image}
                            alt={product.name}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full items-end justify-between p-6">
                            <div className="max-w-[12rem]">
                                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{product.category?.name ?? 'Producto'}</p>
                                <p className="mt-2 text-2xl font-semibold text-slate-900">{product.name}</p>
                            </div>
                            <div className="rounded-full bg-white/70 p-3 backdrop-blur">
                                <ArrowUpRight className="size-5 text-slate-900" />
                            </div>
                        </div>
                    )}
                </div>
            </Link>
            <div className="space-y-4 p-5">
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-sm text-slate-500">{product.brand_entity?.name ?? product.brand ?? product.category?.name ?? 'Coleccion destacada'}</p>
                        {product.featured ? (
                            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                                Destacado
                            </span>
                        ) : null}
                    </div>
                    <Link href={`/tienda/productos/${product.slug}`} className="block text-lg font-semibold text-slate-950 transition hover:text-slate-700">
                        {product.name}
                    </Link>
                    <p className="line-clamp-2 text-sm text-slate-600">
                        {product.short_description || 'Experiencia simple, envio claro y checkout pensado para convertir.'}
                    </p>
                </div>
                <div className="flex items-end justify-between gap-3">
                    <div>
                        {product.sale_price ? (
                            <p className="text-sm text-slate-400 line-through">{formatCurrency(product.price)}</p>
                        ) : null}
                        <p className="text-xl font-semibold text-slate-950">{formatCurrency(currentPrice)}</p>
                    </div>
                    <Button
                        type="button"
                        onClick={() => void handleAdd()}
                        disabled={adding || outOfStock}
                        className="rounded-full bg-[var(--storefront-accent)] px-4 text-white hover:opacity-90"
                    >
                        <ShoppingBag className="mr-2 size-4" />
                        {outOfStock ? 'Sin stock' : adding ? 'Agregando...' : 'Agregar'}
                    </Button>
                </div>
            </div>
        </article>
    );
}
