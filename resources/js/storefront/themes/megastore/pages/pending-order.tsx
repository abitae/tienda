import { Link, router } from '@inertiajs/react';
import axios from 'axios';
import { CreditCard, ReceiptText } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CulqiPaymentForm } from '@/storefront/components/culqi-payment-form';
import { IzipayPaymentForm } from '@/storefront/components/izipay-payment-form';
import { MercadoPagoPaymentForm } from '@/storefront/components/mercadopago-payment-form';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { storefrontError, storefrontInfo, storefrontSuccess } from '@/storefront/feedback';
import { openCulqiCheckout } from '@/storefront/lib/culqi-checkout';
import { processStorefrontCulqiCharge, retryStorefrontPayment } from '@/storefront/services/storefront-cart.service';
import type { StorefrontBranchOption, StorefrontPaymentIntentView, StorefrontStoreInfo } from '@/storefront/types';

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

type PendingOrderPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    order: {
        id: number;
        order_number: string;
        status: string;
        payment_status: string;
        currency?: string;
        buyer_email?: string | null;
        total: number;
        receipt_type: string;
        ordered_at?: string | null;
        cancelled_at?: string | null;
        can_retry_payment: boolean;
        items: Array<{
            id: number;
            product_name: string;
            quantity: number;
            total: number;
        }>;
        electronic_documents: Array<{
            id: number;
            full_number: string;
            document_type: string;
            status: string;
            sunat_status?: string | null;
        }>;
        latest_payment_intent?: StorefrontPaymentIntentView | null;
    };
};

function humanStatus(status: string): string {
    const labels: Record<string, string> = {
        pending_payment: 'Pendiente de pago',
        confirmed: 'Confirmado',
        cancelled: 'Cancelado por falta de pago',
    };

    return labels[status] ?? status;
}

export default function StorefrontPendingOrderPage({ store, branches, order }: PendingOrderPageProps) {
    const Shell = useStorefrontShell();
    const [retrying, setRetrying] = useState(false);
    const [startingCulqi, setStartingCulqi] = useState(false);
    const autostartRef = useRef(false);

    const launchCulqiCheckout = useCallback(async (paymentIntent: NonNullable<PendingOrderPageProps['order']['latest_payment_intent']>) => {
        if (!paymentIntent.checkout) {
            await storefrontError('No hay configuracion publica disponible para abrir Culqi.');

            return;
        }

        setStartingCulqi(true);

        try {
            await openCulqiCheckout(paymentIntent.checkout, {
                onToken: async (tokenId) => {
                    const result = await processStorefrontCulqiCharge(order.id, {
                        payment_intent_id: paymentIntent.id,
                        token_id: tokenId,
                    });

                    await storefrontInfo(result.message ?? 'Culqi recibio tu operacion. Esperamos la confirmacion final del pago.', 'Pago en validacion');
                    router.reload({ only: ['order'] });
                },
                onOrder: async () => {
                    await storefrontInfo('La orden Culqi fue registrada. Esperamos la confirmacion del pago por webhook.', 'Orden de pago creada');
                    router.reload({ only: ['order'] });
                },
                onError: async (message) => {
                    await storefrontError(message);
                },
            }, paymentIntent.checkout.embed
                ? {
                      options: {
                          container: '#culqi-checkout-container',
                          modal: false,
                      },
                  }
                : {
                      options: {
                          modal: true,
                      },
                  });
        } finally {
            setStartingCulqi(false);
        }
    }, [order.id]);

    async function handleRetry() {
        setRetrying(true);

        try {
            const result = await retryStorefrontPayment(order.id);
            await storefrontSuccess('Se generó un nuevo intento de pago para tu pedido.', 'Pago actualizado');

            if (result.payment_intent?.gateway_code === 'culqi' && result.payment_intent.checkout) {
                await launchCulqiCheckout({
                    id: result.payment_intent.id,
                    status: result.payment_intent.status,
                    gateway: result.payment_intent.gateway,
                    gateway_code: result.payment_intent.gateway_code,
                    checkout_url: result.payment_intent.checkout_url,
                    checkout: result.payment_intent.checkout,
                    expires_at: result.payment_intent.expires_at,
                });
            } else if (result.payment_intent?.checkout_url) {
                window.open(result.payment_intent.checkout_url, '_blank', 'noopener,noreferrer');
            } else {
                await storefrontInfo('Tu pedido sigue pendiente. Intenta nuevamente en unos minutos.');
            }

            router.reload({ only: ['order'] });
        } catch (error) {
            if (axios.isAxiosError<{ message?: string }>(error)) {
                await storefrontError(error.response?.data?.message || 'No se pudo generar un nuevo intento de pago.');
            } else {
                await storefrontError('No se pudo generar un nuevo intento de pago.');
            }
        } finally {
            setRetrying(false);
        }
    }

    useEffect(() => {
        if (autostartRef.current) {
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const shouldAutostart = params.get('autostart') === '1';

        if (!shouldAutostart || order.latest_payment_intent?.gateway_code !== 'culqi' || !order.latest_payment_intent.checkout) {
            return;
        }

        autostartRef.current = true;

        void launchCulqiCheckout(order.latest_payment_intent);
    }, [launchCulqiCheckout, order.latest_payment_intent]);

    return (
        <Shell title={order.order_number} store={store} branches={branches}>
            <div className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
                <section className="space-y-6">
                    <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Estado del pedido</p>
                        <h1 className="mt-2 text-4xl font-semibold text-slate-950">{order.order_number}</h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                            {order.status === 'confirmed'
                                ? 'El pago ya fue recibido y tu pedido fue confirmado.'
                                : order.status === 'cancelled'
                                  ? 'El pedido fue cancelado porque no recibimos el pago dentro del tiempo limite.'
                                  : 'Tu pedido fue registrado, pero sigue pendiente hasta que la pasarela confirme el pago.'}
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <p className="text-sm text-slate-500">Estado</p>
                            <p className="mt-3 text-xl font-semibold text-slate-950">{humanStatus(order.status)}</p>
                        </article>
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <p className="text-sm text-slate-500">Pago</p>
                            <p className="mt-3 text-xl font-semibold text-slate-950">{order.payment_status}</p>
                        </article>
                        <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <p className="text-sm text-slate-500">Total</p>
                            <p className="mt-3 text-xl font-semibold text-slate-950">{formatCurrency(order.total)}</p>
                        </article>
                    </div>

                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                        <h2 className="text-2xl font-semibold text-slate-950">Productos</h2>
                        <div className="mt-6 space-y-3">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4">
                                    <div>
                                        <p className="font-semibold text-slate-950">{item.product_name}</p>
                                        <p className="mt-1 text-sm text-slate-600">x{item.quantity}</p>
                                    </div>
                                    <p className="font-semibold text-slate-950">{formatCurrency(item.total)}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {order.electronic_documents.length > 0 ? (
                        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                            <h2 className="text-2xl font-semibold text-slate-950">Comprobantes emitidos</h2>
                            <div className="mt-6 space-y-3">
                                {order.electronic_documents.map((document) => (
                                    <div key={document.id} className="rounded-2xl border border-slate-200 p-4">
                                        <p className="font-semibold text-slate-950">{document.full_number}</p>
                                        <p className="mt-1 text-sm text-slate-600">
                                            Tipo {document.document_type} · Estado {document.sunat_status ?? document.status}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </section>

                <aside className="space-y-5">
                    <div className="rounded-[2.5rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-[0_30px_110px_-48px_rgba(15,23,42,0.78)]">
                        <div className="flex items-center gap-2">
                            <CreditCard className="size-5" />
                            <p className="font-semibold">Pago por pasarela</p>
                        </div>
                        {order.latest_payment_intent ? (
                            <div className="mt-5 space-y-3 text-sm text-white/80">
                                <p>Gateway: {order.latest_payment_intent.gateway ?? 'Pasarela activa'}</p>
                                <p>Estado del intento: {order.latest_payment_intent.status}</p>
                                {order.latest_payment_intent.expires_at ? (
                                    <p>Vence: {new Date(order.latest_payment_intent.expires_at).toLocaleString('es-PE')}</p>
                                ) : null}
                            </div>
                        ) : (
                            <p className="mt-5 text-sm text-white/70">Todavia no hay un intento de pago disponible para este pedido.</p>
                        )}
                        <div className="mt-6 space-y-3">
                            {order.latest_payment_intent?.gateway_code === 'culqi' && order.latest_payment_intent.checkout && order.can_retry_payment ? (
                                <Button
                                    type="button"
                                    onClick={() => {
                                        if (order.latest_payment_intent) {
                                            void launchCulqiCheckout(order.latest_payment_intent);
                                        }
                                    }}
                                    className="h-12 w-full rounded-full bg-white text-slate-950 hover:bg-white/92"
                                >
                                    {order.latest_payment_intent.checkout.embed ? 'Abrir formulario Culqi' : 'Continuar pago'}
                                </Button>
                            ) : null}
                            {order.latest_payment_intent?.checkout_url && order.latest_payment_intent?.gateway_code !== 'culqi' && order.latest_payment_intent?.gateway_code !== 'mercadopago' && order.can_retry_payment ? (
                                <Button asChild className="h-12 w-full rounded-full bg-white text-slate-950 hover:bg-white/92">
                                    <a href={order.latest_payment_intent.checkout_url} target="_blank" rel="noreferrer">
                                        Continuar pago
                                    </a>
                                </Button>
                            ) : null}
                            {order.can_retry_payment ? (
                                <Button type="button" variant="outline" onClick={() => void handleRetry()} disabled={retrying} className="h-12 w-full rounded-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
                                    {retrying ? 'Generando...' : 'Generar nuevo intento'}
                                </Button>
                            ) : null}
                        </div>
                    </div>

                    {order.latest_payment_intent?.gateway_code === 'culqi' && order.latest_payment_intent.checkout && order.can_retry_payment ? (
                        <CulqiPaymentForm
                            checkout={order.latest_payment_intent.checkout}
                            orderNumber={order.order_number}
                            amount={order.latest_payment_intent.checkout.settings.amount}
                            loading={startingCulqi}
                            onStart={() => void launchCulqiCheckout(order.latest_payment_intent!)}
                        />
                    ) : null}

                    {order.latest_payment_intent?.gateway_code === 'mercadopago' && order.latest_payment_intent.public_key && order.latest_payment_intent.preference_id && order.can_retry_payment ? (
                        <div className="rounded-[2rem] border border-slate-200 bg-white p-5">
                            <MercadoPagoPaymentForm
                                orderId={order.id}
                                paymentIntentId={order.latest_payment_intent.id}
                                amount={order.total}
                                currency={order.currency}
                                buyerEmail={order.buyer_email}
                                publicKey={order.latest_payment_intent.public_key}
                                preferenceId={order.latest_payment_intent.preference_id}
                                checkoutUrl={order.latest_payment_intent.checkout_url}
                                onPaid={(message) => {
                                    void storefrontSuccess(message, 'Pago');
                                    router.reload({ only: ['order'] });
                                }}
                                onError={(message) => {
                                    void storefrontError(message);
                                }}
                            />
                        </div>
                    ) : null}

                    {order.latest_payment_intent?.gateway_code === 'izipay' && order.latest_payment_intent.session_token && order.latest_payment_intent.merchant_code && order.latest_payment_intent.transaction_id && order.can_retry_payment ? (
                        <div className="rounded-[2rem] border border-slate-200 bg-white p-5">
                            <IzipayPaymentForm
                                sandbox={Boolean(order.latest_payment_intent.sandbox)}
                                sessionToken={order.latest_payment_intent.session_token}
                                merchantCode={order.latest_payment_intent.merchant_code}
                                transactionId={order.latest_payment_intent.transaction_id}
                                keyRsa={order.latest_payment_intent.key_rsa}
                                orderNumber={order.order_number}
                                amount={order.total}
                                currency={order.currency || 'PEN'}
                                buyerEmail={order.buyer_email}
                                onApproved={() => {
                                    void storefrontInfo('Izipay registro el pago. Esperamos la confirmacion final.', 'Pago en validacion');
                                    router.reload({ only: ['order'] });
                                }}
                                onError={(message) => {
                                    void storefrontError(message);
                                }}
                            />
                        </div>
                    ) : null}

                    <div className="rounded-[2rem] border border-slate-200 bg-white p-5">
                        <div className="flex items-center gap-2">
                            <ReceiptText className="size-5 text-slate-900" />
                            <p className="font-semibold text-slate-950">Comprobante</p>
                        </div>
                        <p className="mt-4 text-sm leading-7 text-slate-600">
                            {order.status === 'confirmed'
                                ? 'Tu comprobante se emitira o ya se encuentra disponible segun el resultado del flujo tributario.'
                                : `El comprobante ${order.receipt_type} se emitira solo cuando el pago sea aprobado.`}
                        </p>
                    </div>

                    <Button asChild variant="outline" className="w-full rounded-full">
                        <Link href="/tienda/mi-cuenta/pedidos">Ver mis pedidos</Link>
                    </Button>
                </aside>
            </div>
        </Shell>
    );
}
