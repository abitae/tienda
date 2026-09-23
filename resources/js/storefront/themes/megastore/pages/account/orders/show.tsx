import { Link } from '@inertiajs/react';
import { AccountNav } from '@/storefront/components/account-nav';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type OrderShowPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    order: {
        id: number;
        order_number: string;
        status: string;
        payment_status: string;
        total: number;
        ordered_at?: string | null;
        shipping_address?: string | null;
        billing_address?: string | null;
        can_retry_payment?: boolean;
        pending_payment_url?: string;
        latest_payment_intent?: {
            id: number;
            status: string;
            gateway?: string | null;
            gateway_code?: string | null;
            checkout_url?: string | null;
            expires_at?: string | null;
        } | null;
        electronic_documents: Array<{
            id: number;
            full_number: string;
            document_type: string;
            status: string;
            sunat_status?: string | null;
        }>;
        items: Array<{
            id: number;
            product_name: string;
            product_sku?: string | null;
            quantity: number;
            unit_price: number;
            total: number;
        }>;
    };
};

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

export default function StorefrontAccountOrderShowPage({ store, branches, order }: OrderShowPageProps) {
    const Shell = useStorefrontShell();
    return (
        <Shell title={order.order_number} store={store} branches={branches}>
            <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
                <AccountNav />
                <section className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Detalle pedido</p>
                            <h1 className="mt-2 text-4xl font-semibold text-slate-950">{order.order_number}</h1>
                            <p className="mt-2 text-sm text-slate-600">Estado {order.status} · Pago {order.payment_status}</p>
                        </div>
                        <Link href="/tienda/mi-cuenta/pedidos" className="text-sm font-medium text-[var(--storefront-accent)]">
                            Volver al historial
                        </Link>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <p className="text-sm text-slate-500">Total</p>
                            <p className="mt-3 text-3xl font-semibold text-slate-950">{formatCurrency(order.total)}</p>
                        </article>
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <p className="text-sm text-slate-500">Intento de pago</p>
                            <p className="mt-3 text-lg font-semibold text-slate-950">{order.latest_payment_intent?.status ?? 'Sin intento'}</p>
                        </article>
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <p className="text-sm text-slate-500">Comprobantes</p>
                            <p className="mt-3 text-lg font-semibold text-slate-950">{order.electronic_documents.length}</p>
                        </article>
                    </div>

                    {order.can_retry_payment ? (
                        <div className="rounded-[2rem] border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
                            <p className="font-semibold">Pedido pendiente de pago</p>
                            <p className="mt-2">Tu pedido aun no se confirma. Debes completar el pago por la pasarela para continuar.</p>
                            <div className="mt-4 flex flex-wrap gap-3">
                                <Link href={order.pending_payment_url ?? `/tienda/pedidos/${order.id}/pendiente-pago`} className="inline-flex rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-900">
                                    Continuar pago
                                </Link>
                            </div>
                        </div>
                    ) : null}

                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                        <h2 className="text-2xl font-semibold text-slate-950">Productos</h2>
                        <div className="mt-6 space-y-4">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="font-semibold text-slate-950">{item.product_name}</p>
                                        <p className="mt-1 text-sm text-slate-600">SKU {item.product_sku ?? 'N/A'} · x{item.quantity}</p>
                                    </div>
                                    <p className="text-lg font-semibold text-slate-950">{formatCurrency(item.total)}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <h2 className="text-xl font-semibold text-slate-950">Entrega</h2>
                            <p className="mt-4 text-sm leading-7 text-slate-600">{order.shipping_address ?? 'Sin direccion registrada.'}</p>
                        </article>
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <h2 className="text-xl font-semibold text-slate-950">Facturacion</h2>
                            <p className="mt-4 text-sm leading-7 text-slate-600">{order.billing_address ?? 'Sin direccion registrada.'}</p>
                        </article>
                    </div>

                    {order.electronic_documents.length > 0 ? (
                        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <h2 className="text-2xl font-semibold text-slate-950">Comprobantes emitidos</h2>
                            <div className="mt-6 space-y-4">
                                {order.electronic_documents.map((document) => (
                                    <div key={document.id} className="rounded-2xl border border-slate-200 p-4">
                                        <p className="font-semibold text-slate-950">{document.full_number}</p>
                                        <p className="mt-1 text-sm text-slate-600">
                                            Tipo {document.document_type} · Estado {document.status} · SUNAT {document.sunat_status ?? 'pendiente'}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </section>
            </div>
        </Shell>
    );
}
