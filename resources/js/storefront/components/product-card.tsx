import { Link } from '@inertiajs/react';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { storefrontError, storefrontSuccess } from '@/storefront/feedback';
import type { StorefrontProduct } from '@/storefront/types';

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

type ProductCardProps = {
    product: StorefrontProduct;
    compact?: boolean;
};

export function ProductCard({ product, compact = false }: ProductCardProps) {
    const { addItem } = useStorefrontCart();
    const [adding, setAdding] = useState(false);
    const currentPrice = product.sale_price ?? product.price;
    const outOfStock = product.track_stock && product.stock <= 0;
    const discount =
        product.sale_price && product.price > 0
            ? Math.round(((product.price - product.sale_price) / product.price) * 100)
            : 0;
    const specs = (product.short_description || '')
        .split(/[.\n•]/)
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 3);
    const rating = 4 + (product.id % 2 === 0 ? 1 : 0);
    const reviewCount = 45 + (product.id % 40);
    const brand = product.brand_entity?.name ?? product.brand ?? product.category?.name ?? 'Ecom';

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
        <article className="sf-card">
            <div className="sf-card-inner">
                <Link href={`/tienda/productos/${product.slug}`} className="sf-card-image">
                    {discount > 0 ? <span className="sf-card-label">-{discount}%</span> : null}
                    {product.image ? (
                        <img src={product.image} alt={product.name} loading="lazy" />
                    ) : (
                        <span className="inline-block align-middle text-sm font-bold text-[var(--ecom-brand-3)]">{product.name}</span>
                    )}
                </Link>

                <div>
                    <Link href={product.brand_entity ? `/tienda/marcas/${product.brand_entity.slug}` : '/tienda/marcas'} className="sf-card-brand">
                        {brand}
                    </Link>
                    <br />
                    <Link href={`/tienda/productos/${product.slug}`} className="sf-card-title line-clamp-2">
                        {product.name}
                    </Link>

                    <div className="sf-card-rating">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <Star key={index} className={`size-3.5 ${index < rating ? 'fill-current' : 'text-[var(--ecom-border)]'}`} />
                        ))}
                        <span>({reviewCount})</span>
                    </div>

                    <div className="sf-card-price">
                        <strong>{formatCurrency(currentPrice)}</strong>
                        {product.sale_price ? <s>{formatCurrency(product.price)}</s> : null}
                    </div>

                    <button type="button" className="sf-btn-cart" onClick={() => void handleAdd()} disabled={adding || outOfStock}>
                        {outOfStock ? 'Out of stock' : adding ? 'Adding...' : 'Add To Cart'}
                    </button>

                    {!compact && specs.length > 0 ? (
                        <ul className="sf-card-features">
                            {specs.map((spec) => (
                                <li key={spec} className="line-clamp-1">
                                    {spec}
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </div>
            </div>
        </article>
    );
}
