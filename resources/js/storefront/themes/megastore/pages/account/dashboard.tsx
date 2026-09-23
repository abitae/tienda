import { Link } from '@inertiajs/react';
import { AccountNav } from '@/storefront/components/account-nav';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type AccountDashboardProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    summary: {
        orders_count: number;
        addresses_count: number;
    };
    recentOrders: Array<{
        id: number;
        order_number: string;
        status: string;
        payment_status: string;
        total: number;
        ordered_at?: string | null;
        can_retry_payment?: boolean;
    }>;
};

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

export default function StorefrontAccountDashboardPage({ store, branches, summary, recentOrders }: AccountDashboardProps) {
    const Shell = useStorefrontShell();
    return (
        <Shell title="Mi cuenta" store={store} branches={branches}>
            <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
                <AccountNav />
                <section className="space-y-6">
                    <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Portal cliente</p>
                        <h1 className="mt-2 text-4xl font-semibold text-slate-950">Resumen de tu cuenta</h1>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <p className="text-sm text-slate-500">Pedidos registrados</p>
                            <p className="mt-3 text-4xl font-semibold text-slate-950">{summary.orders_count}</p>
                            <Link href="/tienda/mi-cuenta/pedidos" className="mt-5 inline-flex text-sm font-medium text-[var(--storefront-accent)]">
                                Ver pedidos
                            </Link>
                        </article>
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <p className="text-sm text-slate-500">Direcciones guardadas</p>
                            <p className="mt-3 text-4xl font-semibold text-slate-950">{summary.addresses_count}</p>
                            <Link href="/tienda/mi-cuenta/direcciones" className="mt-5 inline-flex text-sm font-medium text-[var(--storefront-accent)]">
                                Gestionar direcciones
                            </Link>
                        </article>
                    </div>

                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Actividad reciente</p>
                                <h2 className="mt-2 text-2xl font-semibold text-slate-950">Tus ultimos pedidos</h2>
                            </div>
                            <Link href="/tienda/mi-cuenta/pedidos" className="text-sm font-medium text-[var(--storefront-accent)]">
                                Ver todo
                            </Link>
                        </div>
                        <div className="mt-6 space-y-4">
                            {recentOrders.length > 0 ? recentOrders.map((order) => (
                                <Link key={order.id} href={`/tienda/mi-cuenta/pedidos/${order.id}`} className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4 transition hover:border-slate-300">
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="font-semibold text-slate-950">{order.order_number}</p>
                                        <p className="text-sm font-medium text-slate-600">{formatCurrency(order.total)}</p>
                                    </div>
                                    <p className="text-sm text-slate-600">Estado {order.status} · Pago {order.payment_status}</p>
                                    {order.can_retry_payment ? (
                                        <p className="text-xs font-medium text-[var(--storefront-accent)]">Pendiente de pago</p>
                                    ) : null}
                                </Link>
                            )) : (
                                <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">Aun no tienes pedidos registrados.</p>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </Shell>
    );
}
