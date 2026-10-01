import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    Grid2x2,
    Menu,
    Search,
    ShoppingCart,
    UserRound,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, PropsWithChildren, ReactNode } from 'react';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { defaultStorefrontPageProps, defaultStorefrontSettings } from '@/storefront/defaults';
import { storefrontError, storefrontInfo, storefrontSuccess } from '@/storefront/feedback';
import { ScrollToTopButton, useCartBump, useScrolled } from '@/storefront/motion';
import type {
    StorefrontBranchOption,
    StorefrontPageProps,
    StorefrontStoreInfo,
} from '@/storefront/types';

export type StorefrontShellProps = PropsWithChildren<{
    title: string;
    store: StorefrontStoreInfo;
    branches?: StorefrontBranchOption[];
    hero?: ReactNode;
}>;

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

function StoreLink({
    href,
    className,
    children,
    onNavigate,
}: {
    href: string;
    className?: string;
    children: ReactNode;
    onNavigate?: () => void;
}) {
    const hashIndex = href.indexOf('#');
    const hash = hashIndex >= 0 ? href.slice(hashIndex + 1) : '';
    const path = hashIndex >= 0 ? href.slice(0, hashIndex) : href;

    if (hash && (path === '' || path === '/tienda')) {
        return (
            <a
                href={`#${hash}`}
                className={className}
                onClick={(event) => {
                    const target = document.getElementById(hash);

                    if (target && window.location.pathname.replace(/\/$/, '') === '/tienda') {
                        event.preventDefault();
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        window.history.replaceState(null, '', `#${hash}`);
                    }

                    onNavigate?.();
                }}
            >
                {children}
            </a>
        );
    }

    return (
        <Link href={href || '/tienda'} className={className} onClick={onNavigate}>
            {children}
        </Link>
    );
}

type MenuKey = 'catalogo' | 'account' | 'cart' | 'cats' | null;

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
    const { items, itemCount, subtotal, branchId, setBranchId } = useStorefrontCart();
    const [search, setSearch] = useState('');
    const [searchCategory, setSearchCategory] = useState('');
    const [openMenu, setOpenMenu] = useState<MenuKey>(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [expandedCat, setExpandedCat] = useState<number | null>(null);
    const headerRef = useRef<HTMLElement | null>(null);
    const scrolled = useScrolled(8);
    const cartBump = useCartBump(itemCount);
    const storeName = settings.store_name || store.name;
    const categoryOptions = useMemo(() => [{ id: 0, name: 'Todas las categorias', slug: '' }, ...navigationCategories], [navigationCategories]);
    const accountHref = storefrontAuth.customer ? '/tienda/mi-cuenta' : '/tienda/login';

    useEffect(() => {
        if (flash.success) void storefrontSuccess(flash.success);
        if (flash.error) void storefrontError(flash.error);
        if (flash.status) void storefrontInfo(flash.status);
    }, [flash.error, flash.status, flash.success]);

    useEffect(() => {
        function onDocClick(event: MouseEvent) {
            if (!headerRef.current?.contains(event.target as Node)) {
                setOpenMenu(null);
            }
        }
        function onKey(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpenMenu(null);
                setMobileOpen(false);
            }
        }
        document.addEventListener('mousedown', onDocClick);
        window.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDocClick);
            window.removeEventListener('keydown', onKey);
        };
    }, []);

    function submitSearch(event?: FormEvent) {
        event?.preventDefault();
        setOpenMenu(null);
        router.get(
            '/tienda/buscar',
            {
                search,
                category: searchCategory || undefined,
            },
            { preserveScroll: true },
        );
    }

    function toggleMenu(key: MenuKey) {
        setOpenMenu((current) => (current === key ? null : key));
    }

    const catalogLinks = [
        ...navigationCategories.slice(0, 8).map((category) => ({
            label: category.name,
            href: `/tienda/catalogo?category=${category.slug}`,
        })),
        { label: 'Servidores y workstations', href: '/tienda/catalogo' },
        { label: 'Servicios tecnologicos', href: '/tienda#servicios' },
        { label: 'Ofertas', href: '/tienda/ofertas' },
    ];

    return (
        <>
            <Head title={title}>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap" rel="stylesheet" />
            </Head>
            <div
                className="sf-storefront sf-ecom min-h-screen"
                style={{
                    ['--storefront-accent' as string]: settings.accent_color || '#fd9636',
                    ['--storefront-accent-soft' as string]: settings.accent_color_soft || '#5bc694',
                    ['--ecom-navy' as string]: '#0e224d',
                    ['--ecom-ink' as string]: '#425a8b',
                }}
            >
                <a href="#storefront-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2">
                    Saltar al contenido
                </a>

                {/* Topbar navy — Ecom Home 4 */}
                <div className="sf-topbar">
                    <div className="sf-container flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            {(safeTopbarLinks.length > 0 ? safeTopbarLinks.slice(0, 3) : [
                                { label: 'Servicios', url: '/tienda#servicios' },
                                { label: 'Ofertas', url: '/tienda/ofertas' },
                                { label: 'Mi cuenta', url: '/tienda/mi-cuenta' },
                            ]).map((item, index, arr) => (
                                <span key={`${item.label}-${item.url}`} className="inline-flex items-center gap-3">
                                    <StoreLink href={item.url || '/tienda'}>
                                        {item.label}
                                    </StoreLink>
                                    {index < arr.length - 1 ? <span className="opacity-40">|</span> : null}
                                </span>
                            ))}
                        </div>
                        <p className="hidden text-center md:block">
                            {settings.topbar_message || 'Servidores, workstations e implementacion con soporte.'}
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                            {store.phone ? (
                                <span>
                                    Soporte:{' '}
                                    <span className="sf-success">{store.phone}</span>
                                </span>
                            ) : null}
                            <span className="inline-flex items-center gap-1 opacity-80" title="Proximamente">
                                ES <ChevronDown className="size-3 opacity-70" />
                            </span>
                            <span className="inline-flex items-center gap-1 opacity-80" title="Moneda de la tienda">
                                PEN
                            </span>
                            {branches.length > 0 ? (
                                <select
                                    value={branchId ?? ''}
                                    onChange={(event) => setBranchId(event.target.value ? Number(event.target.value) : null)}
                                    className="rounded bg-white/10 px-2 py-1 text-[11px] outline-none"
                                >
                                    {branches.map((branch) => (
                                        <option key={branch.id} value={branch.id} className="text-slate-900">
                                            {branch.name}
                                        </option>
                                    ))}
                                </select>
                            ) : null}
                        </div>
                    </div>
                </div>

                <header ref={headerRef} className={`sf-header-sticky sf-header sticky top-0 z-40 ${scrolled ? 'is-scrolled' : ''}`}>
                    {/* Main header row */}
                    <div className="sf-container flex flex-wrap items-center gap-3 py-4 lg:gap-5">
                        <Link href="/tienda" className="sf-focus-ring flex shrink-0 items-center gap-2">
                            {store.logo ? (
                                <img src={store.logo} alt={storeName} className="h-9 w-auto object-contain" />
                            ) : (
                                <span className="sf-logo">
                                    {storeName}
                                    <span>®</span>
                                </span>
                            )}
                        </Link>

                        <form onSubmit={submitSearch} className="sf-search order-3 basis-full lg:order-none lg:basis-auto">
                            <div className="sf-search-cat hidden sm:block">
                                <select
                                    value={searchCategory}
                                    onChange={(event) => setSearchCategory(event.target.value)}
                                    aria-label="All categories"
                                >
                                    {categoryOptions.map((category) => (
                                        <option key={category.id} value={category.slug}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder={settings.hero_search_placeholder || 'Busca servidores, workstations o SKU'}
                            />
                            <button type="submit" aria-label="Search">
                                <Search className="size-5" />
                            </button>
                        </form>

                        <div className="sf-quick-links ml-auto hidden items-center xl:flex">
                            <Link href="/tienda/buscar?search=servidor">Servidores</Link>
                            <Link href="/tienda/buscar?search=workstation">Workstations</Link>
                            <Link href="/tienda#servicios">Servicios</Link>
                        </div>

                        <div className="flex items-center">
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => toggleMenu('account')}
                                    className="sf-icon-action hidden sm:flex"
                                >
                                    <UserRound className="size-5" />
                                    Cuenta
                                </button>
                                {openMenu === 'account' ? (
                                    <div className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded border border-[var(--ecom-border)] bg-white py-2 shadow-xl">
                                        <p className="border-b border-[var(--ecom-border)] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--ecom-gray-500)]">
                                            {storefrontAuth.customer ? `Hola ${storefrontAuth.customer.display_name || 'cliente'}` : 'Cuenta'}
                                        </p>
                                        <Link href={accountHref} className="block px-4 py-2 text-sm hover:bg-slate-50" onClick={() => setOpenMenu(null)}>Mi cuenta</Link>
                                        <Link href="/tienda/mi-cuenta/pedidos" className="block px-4 py-2 text-sm hover:bg-slate-50" onClick={() => setOpenMenu(null)}>Mis pedidos</Link>
                                        <Link href="/tienda/mi-cuenta" className="block px-4 py-2 text-sm hover:bg-slate-50" onClick={() => setOpenMenu(null)}>Configuracion</Link>
                                        {!storefrontAuth.customer ? (
                                            <Link href="/tienda/login" className="block px-4 py-2 text-sm font-semibold text-[var(--ecom-brand-2)] hover:bg-slate-50" onClick={() => setOpenMenu(null)}>Iniciar sesion</Link>
                                        ) : null}
                                    </div>
                                ) : null}
                            </div>

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => toggleMenu('cart')}
                                    className={`sf-icon-action ${cartBump ? 'sf-cart-bump' : ''}`}
                                >
                                    <ShoppingCart className="size-5" />
                                    <span className="sf-badge">{itemCount}</span>
                                    Carrito
                                </button>
                                {openMenu === 'cart' ? (
                                    <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded border border-[var(--ecom-border)] bg-white shadow-xl">
                                        <div className="max-h-72 space-y-3 overflow-y-auto p-4">
                                            {items.length === 0 ? (
                                                <p className="py-6 text-center text-sm text-[var(--ecom-gray-500)]">Tu carrito esta vacio</p>
                                            ) : (
                                                items.slice(0, 4).map((item) => (
                                                    <div key={item.id} className="flex gap-3">
                                                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded bg-[#f7f8fa]">
                                                            {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" /> : null}
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <Link href={`/tienda/productos/${item.slug}`} className="line-clamp-2 text-sm font-bold text-[var(--ecom-brand-3)] hover:text-[var(--ecom-brand-1)]" onClick={() => setOpenMenu(null)}>
                                                                {item.name}
                                                            </Link>
                                                            <p className="mt-1 text-xs font-bold text-[var(--ecom-brand-2)]">
                                                                {item.quantity} × {formatCurrency(item.price)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                        <div className="border-t border-[var(--ecom-border)] bg-[#f9fafb] p-4">
                                            <div className="mb-3 flex items-center justify-between text-sm font-bold text-[var(--ecom-brand-3)]">
                                                <span>Total</span>
                                                <span>{formatCurrency(subtotal)}</span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <Link href="/tienda/carrito" className="rounded border border-[var(--ecom-border)] bg-white px-3 py-2 text-center text-xs font-bold uppercase tracking-wide" onClick={() => setOpenMenu(null)}>
                                                    Ver carrito
                                                </Link>
                                                <Link href="/tienda/checkout" className="sf-btn-navy px-3 py-2 text-center text-xs uppercase tracking-wide" onClick={() => setOpenMenu(null)}>
                                                    Checkout
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ) : null}
                            </div>

                            <button type="button" className="sf-focus-ring rounded p-2 lg:hidden" aria-label="Menu" onClick={() => setMobileOpen(true)}>
                                <Menu className="size-6 text-[var(--ecom-brand-3)]" />
                            </button>
                        </div>
                    </div>

                    {/* Secondary nav */}
                    <div className="sf-header-bottom">
                        <div className="sf-container flex items-center gap-2 lg:gap-4">
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => toggleMenu('cats')}
                                    className="sf-btn-category"
                                >
                                    <Grid2x2 className="size-4" />
                                    Categorias
                                    <ChevronDown className={`size-4 transition ${openMenu === 'cats' ? 'rotate-180' : ''}`} />
                                </button>
                                {openMenu === 'cats' ? (
                                    <div className="absolute left-0 top-full z-50 mt-2 flex max-h-[75vh] w-[min(720px,92vw)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
                                        <div className="w-64 shrink-0 overflow-y-auto border-r border-slate-100 py-2">
                                            {navigationCategories.map((category) => {
                                                const hasChildren = (category.children?.length ?? 0) > 0;
                                                const open = expandedCat === category.id || (!expandedCat && category.id === navigationCategories[0]?.id);
                                                return (
                                                    <div key={category.id}>
                                                        <button
                                                            type="button"
                                                            className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-semibold ${open ? 'bg-slate-50 text-[var(--storefront-accent)]' : 'text-[var(--ecom-ink)] hover:bg-slate-50'}`}
                                                            onMouseEnter={() => setExpandedCat(category.id)}
                                                            onClick={() => {
                                                                if (hasChildren) {
                                                                    setExpandedCat(category.id);
                                                                } else {
                                                                    setOpenMenu(null);
                                                                    router.get('/tienda/catalogo', { category: category.slug });
                                                                }
                                                            }}
                                                        >
                                                            {category.name}
                                                            {hasChildren ? <ChevronDown className="-rotate-90 size-4 opacity-40" /> : null}
                                                        </button>
                                                        {hasChildren && open ? (
                                                            <div className="border-t border-slate-50 bg-[#fafbfc] px-4 py-2 lg:hidden">
                                                                {category.children?.map((child) => (
                                                                    <Link
                                                                        key={child.id}
                                                                        href={`/tienda/catalogo?category=${child.slug}`}
                                                                        className="block py-1.5 text-sm text-slate-600 hover:text-[var(--storefront-accent)]"
                                                                        onClick={() => setOpenMenu(null)}
                                                                    >
                                                                        {child.name}
                                                                    </Link>
                                                                ))}
                                                                <Link
                                                                    href={`/tienda/catalogo?category=${category.slug}`}
                                                                    className="mt-1 block py-1.5 text-sm font-bold text-[var(--storefront-accent)]"
                                                                    onClick={() => setOpenMenu(null)}
                                                                >
                                                                    View all
                                                                </Link>
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        <div className="hidden flex-1 overflow-y-auto p-5 lg:block">
                                            {(() => {
                                                const active = navigationCategories.find((c) => c.id === (expandedCat ?? navigationCategories[0]?.id)) ?? navigationCategories[0];
                                                if (!active) return <p className="text-sm text-slate-400">No categories</p>;
                                                return (
                                                    <div>
                                                        <div className="mb-4 flex items-center justify-between">
                                                            <h3 className="text-lg font-black text-[var(--ecom-ink)]">{active.name}</h3>
                                                            <Link href={`/tienda/catalogo?category=${active.slug}`} className="text-sm font-bold text-[var(--storefront-accent)]" onClick={() => setOpenMenu(null)}>
                                                                View all
                                                            </Link>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                                                            {(active.children?.length ? active.children : [{ id: active.id, name: `Todo ${active.name}`, slug: active.slug }]).map((child) => (
                                                                <Link
                                                                    key={child.id}
                                                                    href={`/tienda/catalogo?category=${child.slug}`}
                                                                    className="rounded-lg px-2 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-[var(--storefront-accent)]"
                                                                    onClick={() => setOpenMenu(null)}
                                                                >
                                                                    {child.name}
                                                                </Link>
                                                            ))}
                                                        </div>
                                                        <p className="mt-6 text-xs text-slate-400">{active.products_count} productos</p>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                ) : null}
                            </div>

                            <nav className="sf-main-nav hidden flex-1 items-center overflow-visible lg:flex">
                                <Link href="/tienda">Inicio</Link>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => toggleMenu('catalogo')}
                                        onMouseEnter={() => setOpenMenu('catalogo')}
                                        className={openMenu === 'catalogo' ? 'text-[var(--ecom-brand-2)]' : ''}
                                    >
                                        Tecnologia
                                        <ChevronDown className={`size-3.5 transition ${openMenu === 'catalogo' ? 'rotate-180' : ''}`} />
                                    </button>
                                    {openMenu === 'catalogo' ? (
                                        <div
                                            className="absolute left-0 top-full z-50 mt-1 min-w-[220px] overflow-hidden rounded border border-[var(--ecom-border)] bg-white py-2 shadow-xl"
                                            onMouseLeave={() => setOpenMenu(null)}
                                        >
                                            {catalogLinks.map((link) => (
                                                <Link
                                                    key={link.label}
                                                    href={link.href}
                                                    className="block px-4 py-2 text-sm font-medium text-[var(--ecom-brand-3)] hover:bg-slate-50 hover:text-[var(--ecom-brand-2)]"
                                                    onClick={() => setOpenMenu(null)}
                                                >
                                                    {link.label}
                                                </Link>
                                            ))}
                                        </div>
                                    ) : null}
                                </div>
                                <Link href="/tienda/ofertas">Ofertas</Link>
                                <Link href="/tienda/marcas">Marcas</Link>
                                <StoreLink href="/tienda#servicios">Servicios</StoreLink>
                                <StoreLink href="/tienda#sucursales">Sucursales</StoreLink>
                                <Link href={accountHref}>Mi cuenta</Link>
                            </nav>

                            <Link href="/tienda/ofertas" className="sf-special ml-auto">
                                <span className="sf-special-icon">%</span>
                                OFERTAS
                            </Link>
                        </div>
                    </div>
                </header>

                {openMenu === 'cats' ? (
                    <button type="button" className="fixed inset-0 z-30 cursor-default bg-black/10" aria-label="Close categories" onClick={() => setOpenMenu(null)} />
                ) : null}

                {mobileOpen ? (
                    <div className="sf-drawer-backdrop fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)}>
                        <div className="sf-drawer h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
                            <div className="mb-5 flex items-center justify-between">
                                <p className="font-bold text-[var(--ecom-ink)]">{storeName}</p>
                                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close">
                                    <X className="size-5" />
                                </button>
                            </div>
                            <div className="flex flex-col gap-1 text-sm font-semibold" onClick={() => setMobileOpen(false)}>
                                <Link href="/tienda" className="rounded-lg px-3 py-2 hover:bg-slate-50">Inicio</Link>
                                <Link href="/tienda/catalogo" className="rounded-lg px-3 py-2 hover:bg-slate-50">Tecnologia</Link>
                                <Link href="/tienda/ofertas" className="rounded-lg px-3 py-2 hover:bg-slate-50">Ofertas</Link>
                                <Link href="/tienda/marcas" className="rounded-lg px-3 py-2 hover:bg-slate-50">Marcas</Link>
                                <StoreLink href="/tienda#servicios" className="rounded-lg px-3 py-2 hover:bg-slate-50" onNavigate={() => setMobileOpen(false)}>Servicios</StoreLink>
                                <StoreLink href="/tienda#sucursales" className="rounded-lg px-3 py-2 hover:bg-slate-50" onNavigate={() => setMobileOpen(false)}>Sucursales</StoreLink>
                                <Link href={accountHref} className="rounded-lg px-3 py-2 hover:bg-slate-50">Mi cuenta</Link>
                                <Link href="/tienda/carrito" className="rounded-lg px-3 py-2 hover:bg-slate-50">Carrito ({itemCount})</Link>
                            </div>
                            <div className="mt-6 border-t border-slate-100 pt-4">
                                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Categorias</p>
                                {navigationCategories.map((category) => (
                                    <Link
                                        key={category.id}
                                        href={`/tienda/catalogo?category=${category.slug}`}
                                        className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        {category.name}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : null}

                {hero ? <section className="sf-page-enter sf-container py-4">{hero}</section> : null}

                <main id="storefront-main" className="sf-page-enter sf-container pb-16 pt-2">
                    {children}
                </main>
                <ScrollToTopButton />

                <footer className="sf-footer mt-8">
                    <div className="sf-container grid gap-8 py-12 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr]">
                        <div className="space-y-4">
                            <p className="sf-logo text-[24px]">
                                {storeName}
                                <span>®</span>
                            </p>
                            <p className="max-w-sm text-sm leading-7 text-[var(--ecom-brand-3)]">
                                {settings.store_description || settings.newsletter_description || 'Servidores, workstations y servicios tecnologicos en un solo lugar.'}
                            </p>
                            {store.phone ? (
                                <p className="text-sm text-[var(--ecom-brand-3)]">
                                    Soporte{' '}
                                    <span className="text-lg font-bold text-[var(--ecom-success)]">{store.phone}</span>
                                </p>
                            ) : null}
                            {store.email ? <p className="text-sm text-[var(--ecom-gray-500)]">{store.email}</p> : null}
                            {(settings.payment_badges ?? []).length > 0 ? (
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {(settings.payment_badges ?? []).map((badge) => (
                                        <span key={badge.label} className="rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--ecom-brand-3)]">
                                            {badge.label}
                                        </span>
                                    ))}
                                </div>
                            ) : null}
                        </div>
                        {safeFooterColumns.map((column) => (
                            <div key={column.id}>
                                <p className="pb-3 text-sm font-bold text-[var(--ecom-navy)]">{column.title || 'Column'}</p>
                                <div className="space-y-3 text-sm text-[var(--ecom-brand-3)]">
                                    {(column.items ?? []).map((item) =>
                                        item.url ? (
                                            <StoreLink key={item.id} href={item.url} className="block hover:text-[var(--ecom-brand-2)]">
                                                {item.title}
                                            </StoreLink>
                                        ) : (
                                            <p key={item.id}>{item.title}</p>
                                        ),
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="sf-footer-bottom">
                        <div className="sf-container flex flex-wrap items-center justify-between gap-4 py-4 text-sm text-[var(--ecom-gray-500)]">
                            <p>{settings.footer_legal || `© ${new Date().getFullYear()} ${storeName}. Todos los derechos reservados.`}</p>
                            <div className="flex flex-wrap items-center gap-4">
                                {safeSocialLinks.map((item) => (
                                    <a key={`${item.label}-${item.url}`} href={item.url} target="_blank" rel="noreferrer" className="hover:text-[var(--ecom-brand-2)]">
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
