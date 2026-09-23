import { Head, Link, router, usePage } from '@inertiajs/react';
import { Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { StorefrontShellProps } from '@/storefront/components/storefront-shell';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { defaultStorefrontPageProps, defaultStorefrontSettings } from '@/storefront/defaults';
import { storefrontError, storefrontInfo, storefrontSuccess } from '@/storefront/feedback';
import { ScrollToTopButton, useCartBump, useScrolled } from '@/storefront/motion';
import { getThemeDefinition, type ThemeDefinition } from '@/storefront/themes/definitions';
import type { StorefrontPageProps } from '@/storefront/types';
import type { StorefrontTemplateKey } from '@/storefront/templates';

function formatMoney(value: number) {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

function ThemeRoot({
    theme,
    settings,
    children,
}: {
    theme: ThemeDefinition;
    settings: typeof defaultStorefrontSettings;
    children: ReactNode;
}) {
    return (
        <div
            className="sf-storefront min-h-screen"
            style={{
                background: theme.surface,
                color: theme.ink,
                fontFamily: theme.fontFamily,
                ['--storefront-accent' as string]: settings.accent_color || theme.accentFallback,
                ['--storefront-accent-soft' as string]: settings.accent_color_soft || theme.accentSoftFallback,
                ['--theme-surface' as string]: theme.surface,
                ['--theme-surface-alt' as string]: theme.surfaceAlt,
                ['--theme-ink' as string]: theme.ink,
                ['--theme-muted' as string]: theme.muted,
                ['--theme-border' as string]: theme.border,
                ['--theme-card' as string]: theme.card,
                ['--theme-radius' as string]: theme.radius,
            }}
        >
            <link rel="stylesheet" href={theme.googleFonts} />
            {children}
        </div>
    );
}

export function createThemedShell(template: Exclude<StorefrontTemplateKey, 'megastore'>) {
    return function ThemedShell({ children, title, store, branches = [] }: StorefrontShellProps) {
        const theme = getThemeDefinition(template)!;
        const { props } = usePage<StorefrontPageProps>();
        const settings = { ...defaultStorefrontSettings, ...(props.settings ?? {}) };
        const navigationCategories = props.navigationCategories ?? defaultStorefrontPageProps.navigationCategories;
        const footerColumns = props.footerColumns ?? defaultStorefrontPageProps.footerColumns;
        const storefrontAuth = props.storefrontAuth ?? { account: null, customer: null };
        const flash = props.flash ?? {};
        const { itemCount, subtotal, setBranchId, branchId } = useStorefrontCart();
        const [search, setSearch] = useState('');
        const [mobileOpen, setMobileOpen] = useState(false);
        const scrolled = useScrolled(10);
        const cartBump = useCartBump(itemCount);
        const storeName = settings.store_name || store.name;
        const accountHref = storefrontAuth.customer ? '/tienda/mi-cuenta' : '/tienda/login';
        const accountLabel = storefrontAuth.customer ? 'Cuenta' : 'Ingresar';
        const topLinks = useMemo(() => settings.topbar_links ?? [], [settings.topbar_links]);

        useEffect(() => {
            if (flash.success) void storefrontSuccess(flash.success);
            if (flash.error) void storefrontError(flash.error);
            if (flash.status) void storefrontInfo(flash.status);
        }, [flash.error, flash.status, flash.success]);

        useEffect(() => {
            if (!mobileOpen) {
                return;
            }

            const onKey = (event: KeyboardEvent) => {
                if (event.key === 'Escape') {
                    setMobileOpen(false);
                }
            };

            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', onKey);

            return () => {
                document.body.style.overflow = '';
                window.removeEventListener('keydown', onKey);
            };
        }, [mobileOpen]);

        function submitSearch(event?: FormEvent) {
            event?.preventDefault();
            router.get('/tienda/buscar', { search }, { preserveScroll: true });
        }

        const branchSelect =
            branches.length > 0 ? (
                <select
                    value={branchId ?? ''}
                    onChange={(event) => setBranchId(Number(event.target.value))}
                    className="border px-2 py-1 text-xs outline-none"
                    style={{ borderColor: theme.border, background: theme.card, color: theme.ink, borderRadius: theme.radius }}
                >
                    {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                            {branch.name}
                        </option>
                    ))}
                </select>
            ) : null;

        const navLinks = (
            <>
                <Link href="/tienda/catalogo" className="hover:opacity-70">
                    Catalogo
                </Link>
                <Link href="/tienda/marcas" className="hover:opacity-70">
                    Marcas
                </Link>
                <Link href="/tienda/ofertas" className="hover:opacity-70">
                    Ofertas
                </Link>
                {navigationCategories.slice(0, theme.header === 'rail' || theme.header === 'marketplace' ? 10 : 5).map((category) => (
                    <Link key={category.id} href={`/tienda/catalogo?category=${category.slug}`} className="hover:opacity-70">
                        {category.name}
                    </Link>
                ))}
            </>
        );

        const searchField = (
            <form onSubmit={submitSearch} className="flex min-w-0 flex-1 items-center gap-2">
                <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={settings.hero_search_placeholder || 'Buscar productos'}
                    className="w-full border px-3 py-2 text-sm outline-none"
                    style={{ borderColor: theme.border, background: theme.dark ? theme.surfaceAlt : '#fff', color: theme.ink, borderRadius: theme.radius }}
                />
                <button
                    type="submit"
                    className="sf-btn-press sf-focus-ring inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold"
                    style={{ background: 'var(--storefront-accent)', color: theme.dark ? '#020617' : '#fff', borderRadius: theme.radius }}
                >
                    <Search className="size-4" />
                    <span className="hidden sm:inline">Buscar</span>
                </button>
            </form>
        );

        const cartLink = (
            <Link href="/tienda/carrito" className={`sf-focus-ring inline-flex items-center gap-2 text-sm font-semibold ${cartBump ? 'sf-cart-bump' : ''}`}>
                <ShoppingBag className="size-4" />
                <span>
                    {itemCount}
                    {theme.header === 'marketplace' || theme.header === 'board' ? ` · ${formatMoney(subtotal)}` : ''}
                </span>
            </Link>
        );

        const accountLink = (
            <Link href={accountHref} className="sf-focus-ring inline-flex items-center gap-2 text-sm transition hover:opacity-70">
                <UserRound className="size-4" />
                {accountLabel}
            </Link>
        );

        const stickyClass = `sf-header-sticky ${scrolled ? 'is-scrolled' : ''}`;

        let header: ReactNode = null;

        if (theme.header === 'editorial') {
            header = (
                <header className={`sticky top-0 z-40 border-b ${stickyClass}`} style={{ borderColor: theme.border, background: theme.surface }}>
                    <div className="mx-auto flex items-center justify-between px-6 py-8" style={{ maxWidth: theme.maxWidth }}>
                        <button type="button" className="lg:hidden" onClick={() => setMobileOpen(true)}>
                            <Menu className="size-5" />
                        </button>
                        <Link href="/tienda" className="text-3xl tracking-[0.2em] uppercase" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                            {storeName}
                        </Link>
                        <div className="hidden items-center gap-8 text-sm tracking-[0.12em] uppercase lg:flex">
                            {navLinks}
                            {accountLink}
                            {cartLink}
                        </div>
                        <div className="lg:hidden">{cartLink}</div>
                    </div>
                    <div className="mx-auto px-6 pb-6" style={{ maxWidth: theme.maxWidth }}>
                        {searchField}
                    </div>
                </header>
            );
        } else if (theme.header === 'marketplace') {
            header = (
                <header className={`sticky top-0 z-40 border-b ${stickyClass}`} style={{ borderColor: theme.border, background: theme.ink, color: '#fff' }}>
                    <div className="mx-auto flex items-center gap-3 px-3 py-2" style={{ maxWidth: theme.maxWidth }}>
                        <Link href="/tienda" className="shrink-0 px-2 py-1 text-sm font-black" style={{ background: 'var(--storefront-accent)', color: theme.ink, borderRadius: theme.radius }}>
                            {storeName}
                        </Link>
                        {searchField}
                        {branchSelect}
                        {accountLink}
                        {cartLink}
                    </div>
                    <nav className="mx-auto flex gap-4 overflow-x-auto px-3 py-2 text-xs" style={{ maxWidth: theme.maxWidth, color: '#e4e4e7' }}>
                        {navLinks}
                    </nav>
                </header>
            );
        } else if (theme.header === 'centered') {
            header = (
                <header className={`sticky top-0 z-40 border-b ${stickyClass}`} style={{ borderColor: theme.border, background: theme.card }}>
                    {settings.topbar_message ? (
                        <div className="px-4 py-2 text-center text-xs" style={{ background: theme.surfaceAlt, color: theme.muted }}>
                            {settings.topbar_message}
                        </div>
                    ) : null}
                    <div className="mx-auto flex flex-col items-center gap-5 px-6 py-8" style={{ maxWidth: theme.maxWidth }}>
                        <Link href="/tienda" className="text-4xl font-semibold tracking-tight" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                            {storeName}
                        </Link>
                        <nav className="hidden items-center gap-8 text-sm lg:flex">{navLinks}</nav>
                        <div className="flex w-full max-w-xl items-center gap-3">
                            {searchField}
                            {accountLink}
                            {cartLink}
                        </div>
                    </div>
                </header>
            );
        } else if (theme.header === 'glass') {
            header = (
                <header className={`sticky top-0 z-40 border-b backdrop-blur ${stickyClass}`} style={{ borderColor: theme.border, background: 'rgba(11,11,13,0.82)' }}>
                    <div className="mx-auto flex items-center justify-between gap-4 px-6 py-5" style={{ maxWidth: theme.maxWidth }}>
                        <Link href="/tienda" className="text-2xl tracking-[0.28em] uppercase" style={{ color: 'var(--storefront-accent)', fontFamily: theme.displayFont }}>
                            {storeName}
                        </Link>
                        <nav className="hidden items-center gap-6 text-sm tracking-[0.16em] uppercase lg:flex" style={{ color: theme.muted }}>
                            {navLinks}
                        </nav>
                        <div className="flex items-center gap-4">
                            {accountLink}
                            {cartLink}
                        </div>
                    </div>
                </header>
            );
        } else if (theme.header === 'board') {
            header = (
                <header className={`sticky top-0 z-40 ${stickyClass}`} style={{ background: theme.card }}>
                    <div className="px-4 py-2 text-center text-sm font-bold text-white" style={{ background: 'var(--storefront-accent)' }}>
                        {settings.topbar_message || 'Envios gratis en pedidos seleccionados'}
                    </div>
                    <div className="border-b" style={{ borderColor: theme.border, background: theme.card }}>
                        <div className="mx-auto flex flex-wrap items-center gap-3 px-4 py-4" style={{ maxWidth: theme.maxWidth }}>
                            <Link href="/tienda" className="text-2xl font-black" style={{ color: 'var(--storefront-accent)' }}>
                                {storeName}
                            </Link>
                            {searchField}
                            {branchSelect}
                            {accountLink}
                            {cartLink}
                        </div>
                        <nav className="mx-auto flex gap-3 overflow-x-auto px-4 pb-4 text-sm font-semibold" style={{ maxWidth: theme.maxWidth }}>
                            {navigationCategories.map((category) => (
                                <Link
                                    key={category.id}
                                    href={`/tienda/catalogo?category=${category.slug}`}
                                    className="shrink-0 border px-3 py-1.5"
                                    style={{ borderColor: theme.border, borderRadius: theme.radius, background: theme.surfaceAlt }}
                                >
                                    {category.name}
                                </Link>
                            ))}
                        </nav>
                    </div>
                </header>
            );
        } else if (theme.header === 'split') {
            header = (
                <header className={`sticky top-0 z-40 border-b ${stickyClass}`} style={{ borderColor: theme.border, background: theme.card }}>
                    <div className="mx-auto grid items-center gap-4 px-6 py-5 lg:grid-cols-[1fr_auto_1fr]" style={{ maxWidth: theme.maxWidth }}>
                        <nav className="hidden items-center gap-5 text-sm lg:flex">{navLinks}</nav>
                        <Link href="/tienda" className="justify-self-center text-3xl font-bold tracking-tight">
                            {storeName}
                        </Link>
                        <div className="flex items-center justify-end gap-4">
                            {searchField}
                            {accountLink}
                            {cartLink}
                        </div>
                    </div>
                </header>
            );
        } else if (theme.header === 'freshbar') {
            header = (
                <header className={`sticky top-0 z-40 border-b ${stickyClass}`} style={{ borderColor: theme.border, background: theme.card }}>
                    <div className="mx-auto flex flex-wrap items-center gap-3 px-4 py-4" style={{ maxWidth: theme.maxWidth }}>
                        <Link href="/tienda" className="text-2xl font-bold" style={{ color: 'var(--storefront-accent)' }}>
                            {storeName}
                        </Link>
                        <div className="min-w-[16rem] flex-1">{searchField}</div>
                        {branchSelect}
                        {accountLink}
                        <Link href="/tienda/carrito" className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white" style={{ background: 'var(--storefront-accent)', borderRadius: theme.radius }}>
                            <ShoppingBag className="size-4" />
                            {itemCount} items
                        </Link>
                    </div>
                    <div className="mx-auto flex gap-2 overflow-x-auto px-4 pb-4" style={{ maxWidth: theme.maxWidth }}>
                        {navigationCategories.map((category) => (
                            <Link
                                key={category.id}
                                href={`/tienda/catalogo?category=${category.slug}`}
                                className="shrink-0 px-4 py-2 text-sm font-medium"
                                style={{ background: theme.surfaceAlt, borderRadius: theme.radius, color: theme.ink }}
                            >
                                {category.name}
                            </Link>
                        ))}
                    </div>
                </header>
            );
        } else if (theme.header === 'rail') {
            header = (
                <header className={`sticky top-0 z-40 border-b ${stickyClass}`} style={{ borderColor: theme.border, background: 'rgba(2,6,23,0.92)', backdropFilter: 'blur(12px)' }}>
                    <div className="mx-auto flex items-center gap-4 px-4 py-3" style={{ maxWidth: theme.maxWidth }}>
                        <Link href="/tienda" className="text-lg font-semibold tracking-wide" style={{ color: 'var(--storefront-accent)' }}>
                            {storeName}
                        </Link>
                        <div className="hidden flex-1 lg:block">{searchField}</div>
                        <nav className="hidden items-center gap-4 text-xs uppercase tracking-[0.18em] xl:flex" style={{ color: theme.muted }}>
                            {navigationCategories.slice(0, 6).map((category) => (
                                <Link key={category.id} href={`/tienda/catalogo?category=${category.slug}`}>
                                    {category.name}
                                </Link>
                            ))}
                        </nav>
                        {accountLink}
                        {cartLink}
                    </div>
                </header>
            );
        } else {
            header = (
                <header className={`sticky top-0 z-40 border-b ${stickyClass}`} style={{ borderColor: theme.border, background: theme.card }}>
                    <div className="mx-auto flex items-end justify-between gap-4 px-6 py-6" style={{ maxWidth: theme.maxWidth }}>
                        <div>
                            <p className="text-xs uppercase tracking-[0.3em]" style={{ color: theme.muted }}>
                                {settings.store_tagline || 'Boutique'}
                            </p>
                            <Link href="/tienda" className="mt-2 block text-4xl" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                                {storeName}
                            </Link>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                            <nav className="hidden items-center gap-5 text-sm lg:flex">{navLinks}</nav>
                            <div className="flex items-center gap-3">
                                {accountLink}
                                {cartLink}
                            </div>
                        </div>
                    </div>
                    <div className="mx-auto px-6 pb-5" style={{ maxWidth: theme.maxWidth }}>
                        {searchField}
                    </div>
                </header>
            );
        }

        return (
            <>
                <Head title={title} />
                <ThemeRoot theme={theme} settings={settings}>
                    <a href="#storefront-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:px-3 focus:py-2" style={{ background: theme.card, color: theme.ink }}>
                        Saltar al contenido
                    </a>
                    {header}
                    {mobileOpen ? (
                        <div className="sf-drawer-backdrop fixed inset-0 z-50 lg:hidden" style={{ background: 'rgba(0,0,0,0.45)' }} onClick={() => setMobileOpen(false)}>
                            <div className="sf-drawer h-full w-80 max-w-[85vw] p-6 shadow-2xl" style={{ background: theme.card, color: theme.ink }} onClick={(event) => event.stopPropagation()}>
                                <div className="mb-6 flex items-center justify-between">
                                    <p className="font-semibold">{storeName}</p>
                                    <button type="button" className="sf-focus-ring rounded-full p-1" aria-label="Cerrar menu" onClick={() => setMobileOpen(false)}>
                                        <X className="size-5" />
                                    </button>
                                </div>
                                <div className="flex flex-col gap-4 text-sm" onClick={() => setMobileOpen(false)}>{navLinks}</div>
                            </div>
                        </div>
                    ) : null}
                    <main id="storefront-main" className="sf-page-enter mx-auto px-4 py-8 sm:px-6" style={{ maxWidth: theme.maxWidth }}>
                        {children}
                    </main>
                    <ScrollToTopButton dark={theme.dark} />
                    <footer className="mt-10 border-t" style={{ borderColor: theme.border, background: theme.surfaceAlt }}>
                        <div className="mx-auto grid gap-8 px-4 py-12 sm:px-6 md:grid-cols-4" style={{ maxWidth: theme.maxWidth }}>
                            <div>
                                <p className="text-xl font-semibold" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                                    {storeName}
                                </p>
                                <p className="mt-3 text-sm leading-7" style={{ color: theme.muted }}>
                                    {settings.store_description || settings.footer_legal}
                                </p>
                                {topLinks.length > 0 ? (
                                    <div className="mt-4 flex flex-wrap gap-3 text-sm">
                                        {topLinks.map((link) => (
                                            <Link key={`${link.label}-${link.url}`} href={link.url || '/tienda'} style={{ color: 'var(--storefront-accent)' }}>
                                                {link.label}
                                            </Link>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                            {footerColumns.slice(0, 2).map((column) => (
                                <div key={column.id}>
                                    <p className="text-sm font-semibold uppercase tracking-[0.18em]">{column.title}</p>
                                    <div className="mt-3 space-y-2 text-sm" style={{ color: theme.muted }}>
                                        {column.items.map((item) => (
                                            <Link key={item.id} href={item.url || '/tienda'} className="block hover:opacity-80">
                                                {item.title}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            ))}
                            <div>
                                <p className="text-sm font-semibold uppercase tracking-[0.18em]">Categorias</p>
                                <div className="mt-3 space-y-2 text-sm" style={{ color: theme.muted }}>
                                    {navigationCategories.slice(0, 8).map((category) => (
                                        <Link key={category.id} href={`/tienda/catalogo?category=${category.slug}`} className="block">
                                            {category.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="border-t px-4 py-4 text-center text-xs" style={{ borderColor: theme.border, color: theme.muted }}>
                            {settings.footer_legal || `© ${new Date().getFullYear()} ${storeName}`}
                        </div>
                    </footer>
                </ThemeRoot>
            </>
        );
    };
}
