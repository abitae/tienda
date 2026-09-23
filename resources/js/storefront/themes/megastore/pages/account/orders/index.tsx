import { Link } from '@inertiajs/react';
import { AccountNav } from '@/storefront/components/account-nav';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type OrdersPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    orders: Array<{
        id: number;
        order_number: string;
        status: string;
        payment_status: string;
        total: number;
        ordered_at?: string | null;
        can_retry_payment?: boolean;
        electronic_documents: Array<{
            id: number;
            full_number: string;
            document_type: string;
            status: string;
            sunat_status?: string | null;
        }>;
    }>;
    pagination: {
        current_page: number;
        last_page: number;
        total: number;
    };
};

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

export default function StorefrontAccountOrdersPage({ store, branches, orders, pagination }: OrdersPageProps) {
    const Shell = useStorefrontShell();
    return (
        <Shell title="Mis pedidos" store={store} branches={branches}>
            <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
                <AccountNav />
                <section className="space-y-6">
                    <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Historial</p>
                        <h1 className="mt-2 text-4xl font-semibold text-slate-950">Mis pedidos</h1>
                        <p className="mt-3 text-sm text-slate-600">Total registrados: {pagination.total}</p>
                    </div>

                    <div className="space-y-4">
                        {orders.length > 0 ? orders.map((order) => (
                            <Link key={order.id} href={`/tienda/mi-cuenta/pedidos/${order.id}`} className="block rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)] transition hover:border-slate-300">
                                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                    <div>
                                        <p className="text-lg font-semibold text-slate-950">{order.order_number}</p>
                                        <p className="mt-1 text-sm text-slate-600">Estado {order.status} · Pago {order.payment_status}</p>
                                        {order.can_retry_payment ? (
                                            <p className="mt-1 text-sm font-medium text-[var(--storefront-accent)]">Pendiente de pago. Puedes reintentar desde el detalle.</p>
                                        ) : null}
                                    </div>
                                    <p className="text-xl font-semibold text-slate-950">{formatCurrency(order.total)}</p>
                                </div>
                                {order.electronic_documents.length > 0 ? (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {order.electronic_documents.map((document) => (
                                            <span key={document.id} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                                                {document.full_number}
                                            </span>
                                        ))}
                                    </div>
                                ) : null}
                            </Link>
                        )) : (
                            <p className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">Aun no tienes pedidos vinculados a tu cuenta.</p>
                        )}
                    </div>
                </section>
            </div>
        </Shell>
    );
}
