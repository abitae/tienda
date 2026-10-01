import { Link } from '@inertiajs/react';
import { Gift, MessageCircle, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Reveal } from '@/storefront/motion';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useThemeDefinition } from '@/storefront/themes/engine/use-theme';
import type { StorefrontPageProps, StorefrontProduct, StorefrontStoreInfo } from '@/storefront/types';

type HomeProps = StorefrontPageProps & {
    store: StorefrontStoreInfo;
    branches: StorefrontPageProps['branches'];
    featuredProducts: StorefrontProduct[];
    latestProducts: StorefrontProduct[];
    saleProducts: StorefrontProduct[];
};

function money(product: StorefrontProduct) {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(product.sale_price ?? product.price);
}

function ProductThumb({ product, aspect = 'aspect-[4/5]', index = 0 }: { product: StorefrontProduct; aspect?: string; index?: number }) {
    const theme = useThemeDefinition();
    return (
        <Reveal
            as="div"
            delay={Math.min(index, 8) * 45}
            className="sf-lift group overflow-hidden border"
            style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius === '999px' ? '1.5rem' : theme.radius }}
        >
            <Link href={`/tienda/productos/${product.slug}`} className="sf-focus-ring block">
                <div className={`sf-img-zoom ${aspect}`} style={{ background: theme.surfaceAlt }}>
                    {product.image ? <img src={product.image} alt={product.name} className="h-full w-full object-cover" loading="lazy" /> : null}
                </div>
                <div className="space-y-1 p-4">
                    <p className="text-xs uppercase tracking-[0.16em]" style={{ color: theme.muted }}>
                        {product.brand_entity?.name || product.brand || product.category?.name}
                    </p>
                    <div className="flex items-start justify-between gap-3">
                        <p className="text-base font-semibold leading-snug transition group-hover:opacity-80">{product.name}</p>
                        <p className="shrink-0 text-sm font-bold" style={{ color: 'var(--storefront-accent)' }}>
                            {money(product)}
                        </p>
                    </div>
                </div>
            </Link>
        </Reveal>
    );
}

export default function ThemedHome(props: HomeProps) {
    const Shell = useStorefrontShell();
    const theme = useThemeDefinition();
    const hero = props.heroBanners[0];
    const featured = props.featuredProducts.slice(0, 8);
    const latest = props.latestProducts.slice(0, 8);
    const sales = props.saleProducts.slice(0, 8);
    const display = theme.displayFont || theme.fontFamily;

    let body: ReactNode = null;

    if (theme.home === 'lookbook') {
        body = (
            <>
                <section className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
                    <div>
                        <p className="text-xs uppercase tracking-[0.35em]" style={{ color: theme.muted }}>
                            {props.settings.store_tagline}
                        </p>
                        <h1 className="mt-4 text-5xl leading-none md:text-7xl" style={{ fontFamily: display }}>
                            {hero?.title || props.settings.home_featured_title || props.settings.store_name}
                        </h1>
                        <p className="mt-6 max-w-lg text-lg leading-8" style={{ color: theme.muted }}>
                            {hero?.description || props.settings.store_description}
                        </p>
                        <Link href={hero?.cta_url || '/tienda/catalogo'} className="mt-8 inline-block border-b pb-1 text-sm uppercase tracking-[0.2em]" style={{ borderColor: theme.ink }}>
                            {hero?.cta_label || 'Ver coleccion'}
                        </Link>
                    </div>
                    <div className="min-h-[28rem] overflow-hidden" style={{ background: theme.surfaceAlt }}>
                        {hero?.image ? <img src={hero.image} alt={hero.title || ''} className="h-full w-full object-cover" /> : null}
                    </div>
                </section>
                <section className="mt-16 grid gap-8 md:grid-cols-2">
                    {featured.slice(0, 4).map((product, index) => (
                        <ProductThumb key={product.id} product={product} index={index} />
                    ))}
                </section>
            </>
        );
    } else if (theme.home === 'dense') {
        body = (
            <>
                <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                    <div className="overflow-hidden border p-5" style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius }}>
                        <p className="text-xs font-bold uppercase tracking-[0.2em]">Destacado</p>
                        <h1 className="mt-3 text-3xl font-black">{hero?.title || props.settings.store_name}</h1>
                        <p className="mt-3 text-sm" style={{ color: theme.muted }}>
                            {hero?.description || props.settings.store_description}
                        </p>
                        <Link href={hero?.cta_url || '/tienda/catalogo'} className="mt-5 inline-flex px-4 py-2 text-sm font-bold" style={{ background: 'var(--storefront-accent)', color: theme.ink, borderRadius: theme.radius }}>
                            {hero?.cta_label || 'Comprar ahora'}
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {props.navigationCategories.slice(0, 6).map((category) => (
                            <Link key={category.id} href={`/tienda/catalogo?category=${category.slug}`} className="border p-4 text-sm font-semibold" style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius }}>
                                {category.name}
                                <span className="mt-2 block text-xs font-normal" style={{ color: theme.muted }}>
                                    {category.products_count} productos
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
                <section className="mt-8">
                    <div className="mb-4 flex items-end justify-between">
                        <h2 className="text-2xl font-black">Mas vendidos</h2>
                        <Link href="/tienda/catalogo" className="text-sm font-semibold">
                            Ver todo
                        </Link>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {featured.map((product, index) => (
                            <ProductThumb key={product.id} product={product} aspect="aspect-square" index={index} />
                        ))}
                    </div>
                </section>
                {sales.length > 0 ? (
                    <section className="mt-8 border p-4" style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius }}>
                        <h2 className="text-xl font-black">Ofertas del dia</h2>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {sales.map((product, index) => (
                                <ProductThumb key={product.id} product={product} aspect="aspect-square" index={index} />
                            ))}
                        </div>
                    </section>
                ) : null}
            </>
        );
    } else if (theme.home === 'calm') {
        body = (
            <>
                <section className="mx-auto max-w-3xl text-center">
                    <p className="text-sm uppercase tracking-[0.28em]" style={{ color: theme.muted }}>
                        {props.settings.store_tagline}
                    </p>
                    <h1 className="mt-4 text-5xl leading-tight md:text-6xl" style={{ fontFamily: display }}>
                        {hero?.title || props.settings.home_featured_title || 'Espacios con calma'}
                    </h1>
                    <p className="mx-auto mt-5 max-w-xl text-base leading-8" style={{ color: theme.muted }}>
                        {hero?.description || props.settings.store_description}
                    </p>
                    <Link href={hero?.cta_url || '/tienda/catalogo'} className="mt-8 inline-flex px-6 py-3 text-sm font-semibold text-white" style={{ background: 'var(--storefront-accent)', borderRadius: theme.radius }}>
                        {hero?.cta_label || 'Explorar coleccion'}
                    </Link>
                </section>
                <section className="mt-16 overflow-hidden" style={{ borderRadius: theme.radius, background: theme.surfaceAlt, minHeight: '22rem' }}>
                    {hero?.image ? <img src={hero.image} alt="" className="h-full w-full object-cover" /> : null}
                </section>
                <section className="mt-16">
                    <h2 className="text-3xl" style={{ fontFamily: display }}>
                        {props.settings.home_featured_title || 'Seleccion'}
                    </h2>
                    <div className="mt-8 grid gap-6 md:grid-cols-3">
                        {featured.slice(0, 6).map((product, index) => (
                            <ProductThumb key={product.id} product={product} index={index} />
                        ))}
                    </div>
                </section>
            </>
        );
    } else if (theme.home === 'cinematic') {
        body = (
            <>
                <section className="relative min-h-[70vh] overflow-hidden border" style={{ borderColor: theme.border, background: theme.surfaceAlt }}>
                    {hero?.image ? <img src={hero.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" /> : null}
                    <div className="relative flex min-h-[70vh] flex-col justify-end p-8 md:p-14">
                        <p className="text-xs uppercase tracking-[0.4em]" style={{ color: 'var(--storefront-accent)' }}>
                            {props.settings.store_tagline || 'Coleccion'}
                        </p>
                        <h1 className="mt-4 max-w-3xl text-5xl leading-none md:text-7xl" style={{ fontFamily: display }}>
                            {hero?.title || props.settings.store_name}
                        </h1>
                        <p className="mt-5 max-w-xl text-base leading-8" style={{ color: theme.muted }}>
                            {hero?.description || props.settings.store_description}
                        </p>
                        <Link href={hero?.cta_url || '/tienda/catalogo'} className="mt-8 inline-flex w-fit border px-5 py-3 text-xs uppercase tracking-[0.28em]" style={{ borderColor: 'var(--storefront-accent)', color: 'var(--storefront-accent)' }}>
                            {hero?.cta_label || 'Descubrir'}
                        </Link>
                    </div>
                </section>
                <section className="mt-14 grid gap-6 md:grid-cols-3">
                    {featured.slice(0, 3).map((product, index) => (
                        <ProductThumb key={product.id} product={product} aspect="aspect-[3/4]" index={index} />
                    ))}
                </section>
            </>
        );
    } else if (theme.home === 'deals') {
        body = (
            <>
                <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="overflow-hidden border p-6 text-white md:p-10" style={{ background: 'linear-gradient(135deg, var(--storefront-accent), #c2410c)', borderRadius: theme.radius, borderColor: theme.border }}>
                        <p className="text-sm font-bold uppercase tracking-[0.2em]">Campana activa</p>
                        <h1 className="mt-3 text-4xl font-black md:text-6xl">{hero?.title || 'Ofertas irresistibles'}</h1>
                        <p className="mt-4 max-w-lg text-base text-white/90">{hero?.description || props.settings.store_description}</p>
                        <Link href={hero?.cta_url || '/tienda/ofertas'} className="mt-6 inline-flex bg-white px-5 py-3 text-sm font-black" style={{ color: theme.ink, borderRadius: theme.radius }}>
                            {hero?.cta_label || 'Ver ofertas'}
                        </Link>
                    </div>
                    <div className="grid gap-3">
                        {(sales.length > 0 ? sales : featured).slice(0, 2).map((product, index) => (
                            <ProductThumb key={product.id} product={product} aspect="aspect-[16/10]" index={index} />
                        ))}
                    </div>
                </section>
                <section className="mt-8">
                    <h2 className="text-3xl font-black">Categorias top</h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {props.navigationCategories.slice(0, 8).map((category) => (
                            <Link key={category.id} href={`/tienda/catalogo?category=${category.slug}`} className="border p-5 font-bold" style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius }}>
                                {category.name}
                            </Link>
                        ))}
                    </div>
                </section>
                <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {featured.map((product, index) => (
                        <ProductThumb key={product.id} product={product} aspect="aspect-square" index={index} />
                    ))}
                </section>
            </>
        );
    } else if (theme.home === 'mosaic') {
        body = (
            <>
                <section className="grid gap-4 md:grid-cols-6 md:grid-rows-2">
                    <div className="relative overflow-hidden border md:col-span-4 md:row-span-2" style={{ borderColor: theme.border, minHeight: '24rem', borderRadius: theme.radius, background: theme.surfaceAlt }}>
                        {hero?.image ? <img src={hero.image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
                        <div className="absolute inset-0 bg-slate-950/35" />
                        <div className="relative flex h-full flex-col justify-end p-8 text-white">
                            <h1 className="text-4xl font-bold md:text-6xl">{hero?.title || props.settings.store_name}</h1>
                            <p className="mt-3 max-w-md text-sm text-white/85">{hero?.description || props.settings.store_description}</p>
                        </div>
                    </div>
                    {featured.slice(0, 2).map((product, index) => (
                        <div key={product.id} className="md:col-span-2">
                            <ProductThumb key={product.id} product={product} aspect="aspect-[4/5]" index={index} />
                        </div>
                    ))}
                </section>
                <section className="mt-10">
                    <h2 className="text-3xl font-bold">Nuevos ingresos</h2>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {latest.map((product, index) => (
                            <ProductThumb key={product.id} product={product} index={index} />
                        ))}
                    </div>
                </section>
            </>
        );
    } else if (theme.home === 'aisles') {
        const soles = (product: StorefrontProduct) => `S/.${(product.sale_price ?? product.price).toFixed(2)}`;
        const floristCard = (product: StorefrontProduct) => (
            <Link key={product.id} href={`/tienda/productos/${product.slug}`} className="group block">
                <div className="relative overflow-hidden bg-white">
                    {product.sale_price ? (
                        <span className="absolute right-2 top-2 z-10 rounded-md bg-[#f9d10d] px-2 py-1 text-sm">Dscto.</span>
                    ) : null}
                    {product.image ? <img src={product.image} alt={product.name} className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105" /> : <div className="aspect-square bg-white" />}
                </div>
                <div className="px-2 py-4 text-center">
                    <h3 className="text-base font-normal md:text-lg">{product.name}</h3>
                    <p className="mt-2 text-xl">{soles(product)}</p>
                </div>
            </Link>
        );
        const floors = (props.categoryFloors ?? []).filter((floor) => floor.products.length > 0).slice(0, 2);
        const promises = (props.benefitItems ?? []).slice(0, 3);
        const promiseFallback = [
            { title: 'Envio inmediato', description: 'Entregas el mismo dia en la ciudad. Calidad y puntualidad.' },
            { title: 'Compra sin complicaciones', description: 'Pide por WhatsApp o llamada y coordina la entrega en minutos.' },
            { title: 'Detalles que enamoran', description: 'Arreglos y regalos con un toque personal en cada entrega.' },
        ];
        const promiseItems = promises.length > 0
            ? promises.map((item) => ({ title: item.title, description: item.description || '' }))
            : promiseFallback;
        const promiseIcons = [Truck, MessageCircle, Gift];

        body = (
            <>
                <section>
                    <h2 className="mb-5 mt-2 inline-flex flex-col font-medium">
                        <span className="text-xl" style={{ color: 'var(--storefront-accent)' }}>
                            {props.settings.store_tagline || 'Disfruta la calidad de nuestros productos'}
                        </span>
                        <span className="text-3xl text-black md:text-5xl">
                            {hero?.title || props.settings.home_featured_title || 'Nuestros ultimos productos'}
                        </span>
                    </h2>
                    <div className="grid grid-cols-2 gap-6 py-4 md:grid-cols-4">
                        {(latest.length > 0 ? latest : featured).slice(0, 8).map(floristCard)}
                    </div>
                </section>

                {floors.map((floor) => (
                    <section key={floor.id} className="mt-10">
                        <h2 className="mb-5 inline-flex flex-col font-medium">
                            <span className="text-xl" style={{ color: 'var(--storefront-accent)' }}>Revisa nuestros productos</span>
                            <span className="text-3xl text-black md:text-5xl">{floor.title}</span>
                        </h2>
                        <div className="grid grid-cols-2 gap-6 py-4 md:grid-cols-4">
                            {floor.products.slice(0, 8).map(floristCard)}
                        </div>
                        <Link
                            href={`/tienda/catalogo?category=${floor.category.slug}`}
                            className="mx-auto mt-2 block w-max px-4 py-2 text-sm text-white"
                            style={{ background: 'var(--storefront-accent)', borderRadius: theme.radius }}
                        >
                            VER CATEGORIA
                        </Link>
                    </section>
                ))}

                <section className="mt-10 px-4 py-6 text-white" style={{ background: 'var(--storefront-accent-soft)' }}>
                    <div className="grid items-center gap-4 md:grid-cols-3">
                        {promiseItems.map((item, index) => {
                            const Icon = promiseIcons[index % promiseIcons.length];
                            return (
                                <p key={item.title} className="flex flex-col items-center p-4 text-center text-base">
                                    <Icon className="mb-2 size-9" />
                                    <span>
                                        <strong>{item.title}: </strong>
                                        {item.description}
                                    </span>
                                </p>
                            );
                        })}
                    </div>
                </section>

                {sales.length > 0 ? (
                    <section className="mt-10">
                        <h2 className="mb-5 inline-flex flex-col font-medium">
                            <span className="text-xl" style={{ color: 'var(--storefront-accent)' }}>Otras opciones en</span>
                            <span className="text-3xl text-black md:text-5xl">{props.settings.home_categories_title || 'Ofertas'}</span>
                        </h2>
                        <div className="grid grid-cols-2 gap-6 py-4 md:grid-cols-4">
                            {sales.slice(0, 4).map(floristCard)}
                        </div>
                        <Link href="/tienda/ofertas" className="mx-auto mt-2 block w-max px-4 py-2 text-sm text-white" style={{ background: 'var(--storefront-accent)', borderRadius: theme.radius }}>
                            VER CATEGORIA
                        </Link>
                    </section>
                ) : null}
            </>
        );
    } else if (theme.home === 'showcase') {
        body = (
            <>
                <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="overflow-hidden border p-8" style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius, boxShadow: '0 0 60px -20px var(--storefront-accent)' }}>
                        <p className="text-xs uppercase tracking-[0.35em]" style={{ color: 'var(--storefront-accent)' }}>
                            Launch
                        </p>
                        <h1 className="mt-4 text-4xl font-semibold md:text-6xl">{hero?.title || 'Performance store'}</h1>
                        <p className="mt-4 max-w-lg text-sm leading-7" style={{ color: theme.muted }}>
                            {hero?.description || props.settings.store_description}
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link href={hero?.cta_url || '/tienda/catalogo'} className="px-5 py-3 text-sm font-semibold" style={{ background: 'var(--storefront-accent)', color: '#020617', borderRadius: theme.radius }}>
                                {hero?.cta_label || 'Ver equipos'}
                            </Link>
                            <Link href="/tienda/ofertas" className="border px-5 py-3 text-sm" style={{ borderColor: theme.border, borderRadius: theme.radius }}>
                                Ofertas tech
                            </Link>
                        </div>
                    </div>
                    <div className="grid gap-3">
                        {featured.slice(0, 3).map((product, index) => (
                            <ProductThumb key={product.id} product={product} aspect="aspect-[16/9]" index={index} />
                        ))}
                    </div>
                </section>
                <section className="mt-10">
                    <h2 className="text-2xl font-semibold">Catalogo destacado</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {latest.map((product, index) => (
                            <ProductThumb key={product.id} product={product} aspect="aspect-square" index={index} />
                        ))}
                    </div>
                </section>
            </>
        );
    } else {
        body = (
            <>
                <section className="grid gap-10 lg:grid-cols-2 lg:items-center">
                    <div>
                        <p className="text-xs uppercase tracking-[0.35em]" style={{ color: theme.muted }}>
                            {props.settings.store_tagline || 'Hecho con oficio'}
                        </p>
                        <h1 className="mt-4 text-5xl leading-tight" style={{ fontFamily: display }}>
                            {hero?.title || props.settings.store_name}
                        </h1>
                        <p className="mt-5 text-base leading-8" style={{ color: theme.muted }}>
                            {hero?.description || props.settings.store_description}
                        </p>
                        <Link href={hero?.cta_url || '/tienda/catalogo'} className="mt-8 inline-flex border px-5 py-3 text-sm" style={{ borderColor: theme.ink, borderRadius: theme.radius }}>
                            {hero?.cta_label || 'Visitar vitrina'}
                        </Link>
                    </div>
                    <div className="min-h-96 overflow-hidden border" style={{ borderColor: theme.border, background: theme.surfaceAlt, borderRadius: theme.radius }}>
                        {hero?.image ? <img src={hero.image} alt="" className="h-full w-full object-cover" /> : null}
                    </div>
                </section>
                <section className="mt-16">
                    <h2 className="text-3xl" style={{ fontFamily: display }}>
                        Vitrina
                    </h2>
                    <div className="mt-8 grid gap-6 md:grid-cols-3">
                        {featured.slice(0, 6).map((product, index) => (
                            <ProductThumb key={product.id} product={product} index={index} />
                        ))}
                    </div>
                </section>
                {props.featuredBrands?.length ? (
                    <section className="mt-16 border-t pt-10" style={{ borderColor: theme.border }}>
                        <h2 className="text-2xl" style={{ fontFamily: display }}>
                            {props.settings.home_brands_title || 'Casas y productores'}
                        </h2>
                        <div className="mt-6 flex flex-wrap gap-4">
                            {props.featuredBrands.slice(0, 8).map((brand) => (
                                <Link key={brand.id} href={`/tienda/marcas/${brand.slug}`} className="border px-4 py-3 text-sm" style={{ borderColor: theme.border, background: theme.card, borderRadius: theme.radius }}>
                                    {brand.name}
                                </Link>
                            ))}
                        </div>
                    </section>
                ) : null}
            </>
        );
    }

    return (
        <Shell title={props.settings.store_name || props.store.name} store={props.store} branches={props.branches}>
            {body}
        </Shell>
    );
}
