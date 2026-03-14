import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, Menu, Search, ShoppingCart } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { defaultStorefrontPageProps, defaultStorefrontSettings } from '@/storefront/defaults';
import { storefrontError, storefrontInfo, storefrontSuccess } from '@/storefront/feedback';
import type {
    StorefrontBranchOption,
    StorefrontPageProps,
    StorefrontStoreInfo,
} from '@/storefront/types';

type StorefrontShellProps = PropsWithChildren<{
    title: string;
    store: StorefrontStoreInfo;
    branches?: StorefrontBranchOption[];
    hero?: ReactNode;
}>;

export function StorefrontShell({ children, title, store, branches = [], hero }: StorefrontShellProps) {
    const { props } = usePage<StorefrontPageProps>();
    const navigationCategories = props.navigationCategories ?? defaultStorefrontPageProps.navigationCategories;
    const footerColumns = props.footerColumns ?? defaultStorefrontPageProps.footerColumns;
    const settings = { ...defaultStorefrontSettings, ...(props.settings ?? {}) };
    const storefrontAuth = props.storefrontAuth ?? { account: null, customer: null };
    const flash = props.flash ?? {};
    const safeTopbarLinks = settings.topbar_links ?? [];
    const safeSocialLinks = settings.social_links ?? [];
    const safeFooterColumns = footerColumns ?? [];
    const { itemCount, subtotal, branchId, setBranchId } = useStorefrontCart();
    const [search, setSearch] = useState('');
    const [searchCategory, setSearchCategory] = useState('');
    const storeName = settings.store_name || store.name;
    const categoryOptions = useMemo(() => [{ id: 0, name: 'All Category', slug: '' }, ...navigationCategories], [navigationCategories]);

    useEffect(() => {
        if (flash.success) {
            void storefrontSuccess(flash.success);
        }

        if (flash.error) {
            void storefrontError(flash.error);
        }

        if (flash.status) {
            void storefrontInfo(flash.status);
        }
    }, [flash.error, flash.status, flash.success]);

    function submitSearch() {
        router.get(
            '/tienda/buscar',
            {
                search,
                category: searchCategory || undefined,
            },
            { preserveScroll: true },
        );
    }

    return (
        <>
            <Head title={title} />
            <div
                className="min-h-screen bg-white text-slate-900"
                style={{
                    ['--storefront-accent' as string]: settings.accent_color || defaultStorefrontSettings.accent_color || '#dc2626',
                    ['--storefront-accent-soft' as string]: settings.accent_color_soft || defaultStorefrontSettings.accent_color_soft || '#f97316',
                }}
            >
                <div className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
                        <div className="flex flex-wrap items-center gap-4 text-slate-600">
                            {store.phone ? <span>Call us <span className="font-semibold text-[var(--storefront-accent)]">{store.phone}</span></span> : null}
                            {settings.topbar_message ? <span>{settings.topbar_message}</span> : null}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-slate-600">
                            {storefrontAuth.customer ? (
                                <>
                                    <Link href="/tienda/mi-cuenta" className="hover:text-slate-900">Mi cuenta</Link>
                                    <button
                                        type="button"
                                        onClick={() => router.post('/tienda/logout')}
                                        className="hover:text-slate-900"
                                    >
                                        Cerrar sesion
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link href="/tienda/login" className="hover:text-slate-900">Ingresar</Link>
                                    <Link href="/tienda/registro" className="hover:text-slate-900">Crear cuenta</Link>
                                </>
                            )}
                            {safeTopbarLinks.map((item) => (
                                <Link key={`${item.label}-${item.url}`} href={item.url} className="hover:text-slate-900">
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                <header className="bg-white">
                    <div className="mx-auto grid max-w-7xl gap-5 px-4 py-7 sm:px-6 lg:grid-cols-[240px_1fr_88px] lg:items-center lg:px-8">
                        <Link href="/tienda" className="flex items-center">
                            {store.logo ? (
                                <img src={store.logo} alt={storeName} className="h-14 w-auto object-contain" />
                            ) : (
                                <div className="flex items-end gap-1 text-4xl font-black uppercase tracking-tight">
                                    <span className="text-red-600">Mega</span>
                                    <span className="text-slate-800">Store</span>
                                </div>
                            )}
                        </Link>

                        <div className="grid gap-3 lg:grid-cols-[200px_minmax(0,1fr)_132px]">
                            <div className="relative border border-slate-300 bg-white">
                                <select
                                    value={searchCategory}
                                    onChange={(event) => setSearchCategory(event.target.value)}
                                    className="h-12 w-full appearance-none bg-transparent px-4 pr-10 text-sm outline-none"
                                >
                                    {categoryOptions.map((category) => (
                                        <option key={category.id} value={category.slug}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
                            </div>
                            <div className="flex items-center border border-slate-300 bg-white">
                                <Search className="ml-4 size-4 text-slate-400" />
                                <Input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder={settings.hero_search_placeholder || 'Enter keyword here . . .'}
                                    className="h-12 border-0 bg-transparent text-sm shadow-none focus-visible:ring-0"
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            submitSearch();
                                        }
                                    }}
                                />
                            </div>
                            <Button type="button" onClick={submitSearch} className="h-12 rounded-none bg-[var(--storefront-accent)] text-base font-bold uppercase tracking-[0.18em] text-white hover:opacity-90">
                                Search
                            </Button>
                        </div>

                        <div className="flex items-center justify-end">
                            <Link href="/tienda/carrito" className="relative inline-flex items-center justify-center text-slate-700 hover:text-red-600">
                                <ShoppingCart className="size-9" />
                                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--storefront-accent)] px-1 text-[10px] font-bold text-white">
                                    {itemCount}
                                </span>
                                <span className="sr-only">Carrito S/ {subtotal.toFixed(2)}</span>
                            </Link>
                        </div>
                    </div>

                    <div className="border-y border-[var(--storefront-accent)]">
                        <div className="mx-auto grid max-w-7xl lg:grid-cols-[270px_1fr]">
                            <div className="flex h-14 items-center gap-3 bg-[var(--storefront-accent)] px-5 text-sm font-bold uppercase tracking-[0.04em] text-white">
                                <Menu className="size-5" />
                                All Categories
                            </div>
                            <nav className="flex h-14 items-center gap-8 overflow-x-auto bg-white px-6 text-[17px] font-medium">
                                <Link href="/tienda" className="whitespace-nowrap hover:text-[var(--storefront-accent)]">Home</Link>
                                <Link href="/tienda/catalogo" className="whitespace-nowrap hover:text-[var(--storefront-accent)]">Shop</Link>
                                <Link href="/tienda/marcas" className="whitespace-nowrap hover:text-[var(--storefront-accent)]">Brands</Link>
                                <Link href="/tienda/ofertas" className="whitespace-nowrap hover:text-[var(--storefront-accent)]">Offers</Link>
                                {storefrontAuth.customer ? (
                                    <Link href="/tienda/mi-cuenta" className="whitespace-nowrap hover:text-[var(--storefront-accent)]">Mi cuenta</Link>
                                ) : null}
                                {navigationCategories.slice(0, 4).map((category) => (
                                    <Link key={category.id} href={`/tienda/catalogo?category=${category.slug}`} className="whitespace-nowrap hover:text-[var(--storefront-accent)]">
                                        {category.name}
                                    </Link>
                                ))}
                            </nav>
                        </div>
                    </div>
                </header>

                {hero ? <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">{hero}</section> : null}

                <main className="mx-auto max-w-7xl px-4 pb-16 pt-4 sm:px-6 lg:px-8">{children}</main>

                <footer className="mt-8 border-t border-slate-200 bg-[#f8f8f8]">
                    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.15fr_1fr_1fr_1fr] lg:px-8">
                        <div className="space-y-4">
                            <p className="text-lg font-semibold text-slate-950">{storeName}</p>
                            <p className="text-sm leading-7 text-slate-600">
                                {settings.store_description || settings.newsletter_description || 'Catalogo editable, home comercial y compra conectada al backend.'}
                            </p>
                            {branches.length > 0 ? (
                                <select
                                    value={branchId ?? ''}
                                    onChange={(event) => setBranchId(event.target.value ? Number(event.target.value) : null)}
                                    className="h-11 w-full max-w-xs border border-slate-300 bg-white px-4 text-sm outline-none"
                                >
                                    {branches.map((branch) => (
                                        <option key={branch.id} value={branch.id}>
                                            {branch.name}
                                        </option>
                                    ))}
                                </select>
                            ) : null}
                        </div>
                        {safeFooterColumns.map((column) => (
                            <div key={column.id}>
                                <p className="border-b border-slate-200 pb-3 text-sm font-bold uppercase tracking-[0.2em] text-slate-700">{column.title || 'Columna'}</p>
                                <div className="mt-4 space-y-3 text-sm text-slate-600">
                                    {(column.items ?? []).map((item) =>
                                        item.url ? (
                                            <Link key={item.id} href={item.url} className="block hover:text-[var(--storefront-accent)]">
                                                {item.title}
                                            </Link>
                                        ) : (
                                            <p key={item.id}>{item.title}</p>
                                        ),
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="border-t border-slate-200 bg-white">
                        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-sm text-slate-500 sm:px-6 lg:px-8">
                            <p>{settings.footer_legal || 'Todos los derechos reservados.'}</p>
                            <div className="flex flex-wrap items-center gap-4">
                                {safeSocialLinks.map((item) => (
                                    <a key={`${item.label}-${item.url}`} href={item.url} target="_blank" rel="noreferrer" className="hover:text-[var(--storefront-accent)]">
                                        {item.label}
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
