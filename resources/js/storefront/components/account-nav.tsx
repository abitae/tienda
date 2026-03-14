import { Link, usePage } from '@inertiajs/react';
import type { StorefrontPageProps } from '@/storefront/types';

const items = [
    { href: '/tienda/mi-cuenta', label: 'Resumen' },
    { href: '/tienda/mi-cuenta/perfil', label: 'Perfil' },
    { href: '/tienda/mi-cuenta/direcciones', label: 'Direcciones' },
    { href: '/tienda/mi-cuenta/pedidos', label: 'Pedidos' },
];

export function AccountNav() {
    const page = usePage<StorefrontPageProps>();
    const customer = page.props.storefrontAuth?.customer;

    return (
        <aside className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_20px_70px_-36px_rgba(15,23,42,0.18)]">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Mi cuenta</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{customer?.display_name ?? 'Cliente'}</p>
            <div className="mt-5 space-y-2">
                {items.map((item) => {
                    const active = page.url === item.href || page.url.startsWith(`${item.href}/`);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                                active
                                    ? 'bg-[var(--storefront-accent)] text-white'
                                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                            }`}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </div>
        </aside>
    );
}
