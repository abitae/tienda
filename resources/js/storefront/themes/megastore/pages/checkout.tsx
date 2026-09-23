import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { CreditCard, MapPin, ReceiptText } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { defaultStorefrontPageProps } from '@/storefront/defaults';
import { storefrontError, storefrontSuccessModal, storefrontValidation } from '@/storefront/feedback';
import { submitStorefrontCheckout } from '@/storefront/services/storefront-cart.service';
import type {
    StorefrontBranchOption,
    StorefrontGateway,
    StorefrontPageProps,
    StorefrontStoreInfo,
} from '@/storefront/types';

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
}

type ShippingOption = {
    id: string;
    name: string;
    price: number;
    eta: string;
};

type CheckoutPageProps = {
    store: StorefrontStoreInfo;
    paymentGateways: StorefrontGateway[];
    shippingOptions: ShippingOption[];
    branches: StorefrontBranchOption[];
};

export default function StorefrontCheckoutPage({
    store,
    paymentGateways,
    shippingOptions,
    branches,
}: CheckoutPageProps) {
    const Shell = useStorefrontShell();
    const { props } = usePage<StorefrontPageProps>();
    const storefrontCustomer = props.storefrontAuth?.customer;
    const { cart, items, subtotal, branchId, clearCart } = useStorefrontCart();
    const safePaymentGateways = paymentGateways ?? defaultStorefrontPageProps.paymentGateways;
    const safeShippingOptions = shippingOptions ?? [];
    const safeBranches = branches ?? defaultStorefrontPageProps.branches;
    const [shipping, setShipping] = useState(safeShippingOptions[0]?.id ?? 'express');
    const [gateway, setGateway] = useState(safePaymentGateways[0]?.code ?? '');
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        first_name: storefrontCustomer?.first_name ?? '',
        last_name: storefrontCustomer?.last_name ?? '',
        business_name: storefrontCustomer?.business_name ?? '',
        email: storefrontCustomer?.email ?? '',
        phone: storefrontCustomer?.phone ?? '',
        document_type: storefrontCustomer?.document_type ?? 'dni',
        document_number: storefrontCustomer?.document_number ?? '',
        shipping_address: '',
        billing_address: '',
        notes: '',
        receipt_type: 'boleta',
    });

    const selectedShipping = safeShippingOptions.find((item) => item.id === shipping) ?? safeShippingOptions[0];
    const total = subtotal + (selectedShipping?.price ?? 0);

    async function handleSubmit() {
        if (items.length === 0) {
            await storefrontValidation('Agrega al menos un producto antes de continuar.', 'Carrito vacio');

            return;
        }

        if (!gateway) {
            await storefrontValidation('Necesitas una pasarela activa para continuar con el pago.', 'Pasarela requerida');

            return;
        }

        if (!form.first_name || !form.email || !form.phone || !form.shipping_address) {
            await storefrontValidation('Completa nombre, correo, telefono y direccion de entrega.', 'Faltan datos obligatorios');

            return;
        }

        if (form.receipt_type === 'factura') {
            if (form.document_type !== 'ruc') {
                await storefrontValidation('La factura requiere seleccionar RUC como tipo de documento.', 'Datos de facturacion');

                return;
            }

            if (!/^\d{11}$/.test(form.document_number)) {
                await storefrontValidation('La factura requiere un RUC valido de 11 digitos.', 'Datos de facturacion');

                return;
            }

            if (!form.business_name.trim()) {
                await storefrontValidation('La factura requiere razon social.', 'Datos de facturacion');

                return;
            }
        }

        setSubmitting(true);

        try {
            const result = await submitStorefrontCheckout({
                cart_id: cart?.id,
                branch_id: branchId,
                first_name: form.first_name,
                last_name: form.last_name || undefined,
                business_name: form.business_name || undefined,
                email: form.email,
                phone: form.phone,
                document_type: form.document_type || undefined,
                document_number: form.document_number || undefined,
                shipping_address: form.shipping_address,
                billing_address: form.billing_address || form.shipping_address,
                notes: form.notes || undefined,
                payment_method: gateway,
                receipt_type: form.receipt_type,
                create_payment_intent: true,
            });

            await clearCart();
            await storefrontSuccessModal(
                result.payment_intent?.gateway_code === 'culqi'
                    ? `Tu pedido ${result.order_number} quedo pendiente de pago. Abriremos Culqi desde la pagina de seguimiento para completar el cobro.`
                    : result.payment_intent?.checkout_url
                      ? `Tu pedido ${result.order_number} quedo pendiente de pago. Continua con la pasarela para confirmarlo.`
                      : `Tu pedido ${result.order_number} quedo registrado y esta pendiente de pago.`,
                'Pedido pendiente de pago',
                'Ver pedido',
            );

            const target = result.payment_intent?.gateway_code === 'culqi' && result.payment_intent?.checkout
                ? `${result.pending_order_url}?autostart=1`
                : result.pending_order_url;

            router.visit(target);
        } catch (error) {
            if (axios.isAxiosError<{ message?: string; errors?: Record<string, string[]> }>(error)) {
                const message = error.response?.data?.message;
                const errors = error.response?.data?.errors;
                const firstError = errors ? Object.values(errors).flat()[0] : null;
                await storefrontError(firstError || message || 'No se pudo completar el checkout.');
            } else {
                await storefrontError('No se pudo completar el checkout. Revisa los datos e intenta nuevamente.');
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Shell title="Checkout" store={store} branches={safeBranches}>
            <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
                <section className="space-y-6">
                    <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Ultimo paso</p>
                        <h1 className="mt-2 text-4xl font-semibold text-slate-950">Checkout y pago obligatorio</h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                            Tu pedido quedara pendiente hasta que la pasarela confirme el pago. No se emitira boleta o
                            factura hasta recibir la aprobacion del gateway.
                        </p>
                    </div>

                    <div className="grid gap-5 rounded-[2.5rem] border border-slate-200 bg-white p-6 shadow-[0_24px_90px_-42px_rgba(15,23,42,0.26)]">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="first_name">Nombre</Label>
                                <Input id="first_name" value={form.first_name} onChange={(event) => setForm((current) => ({ ...current, first_name: event.target.value }))} placeholder="Tu nombre" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="last_name">Apellido</Label>
                                <Input id="last_name" value={form.last_name} onChange={(event) => setForm((current) => ({ ...current, last_name: event.target.value }))} placeholder="Tu apellido" />
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="email">Correo</Label>
                                <Input id="email" type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="correo@ejemplo.com" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Telefono</Label>
                                <Input id="phone" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} placeholder="999 999 999" />
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="document_type">Tipo documento</Label>
                                <select
                                    id="document_type"
                                    value={form.document_type}
                                    onChange={(event) => setForm((current) => ({ ...current, document_type: event.target.value }))}
                                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                                >
                                    <option value="dni">DNI</option>
                                    <option value="ruc">RUC</option>
                                    <option value="ce">CE</option>
                                    <option value="passport">Pasaporte</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="document_number">Numero</Label>
                                <Input id="document_number" value={form.document_number} onChange={(event) => setForm((current) => ({ ...current, document_number: event.target.value }))} placeholder="Documento" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="business_name">Razon social</Label>
                                <Input id="business_name" value={form.business_name} onChange={(event) => setForm((current) => ({ ...current, business_name: event.target.value }))} placeholder="Solo si pides factura" />
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-5 rounded-[2.5rem] border border-slate-200 bg-white p-6 shadow-[0_24px_90px_-42px_rgba(15,23,42,0.26)]">
                        <div className="flex items-center gap-2">
                            <MapPin className="size-5 text-slate-900" />
                            <h2 className="text-xl font-semibold text-slate-950">Direccion y entrega</h2>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="shipping_address">Direccion de entrega</Label>
                            <Textarea id="shipping_address" value={form.shipping_address} onChange={(event) => setForm((current) => ({ ...current, shipping_address: event.target.value }))} placeholder="Av., calle, referencia y distrito" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="billing_address">Direccion de facturacion</Label>
                            <Textarea id="billing_address" value={form.billing_address} onChange={(event) => setForm((current) => ({ ...current, billing_address: event.target.value }))} placeholder="Opcional. Si lo dejas vacio usaremos la direccion de entrega." />
                        </div>
                        <RadioGroup value={shipping} onValueChange={setShipping} className="grid gap-3">
                            {safeShippingOptions.map((option) => (
                                <label key={option.id} className="flex cursor-pointer items-start gap-4 rounded-[1.5rem] border border-slate-200 p-4 transition hover:border-slate-300">
                                    <RadioGroupItem value={option.id} id={`shipping-${option.id}`} />
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="font-medium text-slate-950">{option.name}</p>
                                            <p className="font-semibold text-slate-950">{formatCurrency(option.price)}</p>
                                        </div>
                                        <p className="mt-1 text-sm text-slate-600">{option.eta}</p>
                                    </div>
                                </label>
                            ))}
                        </RadioGroup>
                    </div>

                    <div className="grid gap-5 rounded-[2.5rem] border border-slate-200 bg-white p-6 shadow-[0_24px_90px_-42px_rgba(15,23,42,0.26)]">
                        <div className="flex items-center gap-2">
                            <ReceiptText className="size-5 text-slate-900" />
                            <h2 className="text-xl font-semibold text-slate-950">Comprobante y pago</h2>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="receipt_type">Tipo de comprobante</Label>
                                <select
                                    id="receipt_type"
                                    value={form.receipt_type}
                                    onChange={(event) => setForm((current) => ({ ...current, receipt_type: event.target.value }))}
                                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                                >
                                    <option value="boleta">Boleta</option>
                                    <option value="factura">Factura</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="notes">Notas</Label>
                                <Input id="notes" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} placeholder="Indicaciones adicionales" />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <CreditCard className="size-5 text-slate-900" />
                            <h3 className="text-lg font-semibold text-slate-950">Pasarela</h3>
                        </div>
                        <RadioGroup value={gateway} onValueChange={setGateway} className="grid gap-3">
                            {safePaymentGateways.length > 0 ? safePaymentGateways.map((item) => (
                                <label key={item.code} className="flex cursor-pointer items-start gap-4 rounded-[1.5rem] border border-slate-200 p-4 transition hover:border-slate-300">
                                    <RadioGroupItem value={item.code} id={`gateway-${item.code}`} />
                                    <div>
                                        <p className="font-medium text-slate-950">{item.name}</p>
                                        <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                                    </div>
                                </label>
                            )) : (
                                <div className="rounded-[1.5rem] border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                    No hay pasarela activa. No es posible confirmar pedidos sin iniciar el pago.
                                </div>
                            )}
                        </RadioGroup>
                    </div>
                </section>

                <aside className="space-y-5">
                    <div className="rounded-[2.5rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-[0_30px_110px_-48px_rgba(15,23,42,0.78)]">
                        <p className="text-xs uppercase tracking-[0.28em] text-white/55">Resumen final</p>
                        <div className="mt-5 space-y-4">
                            {items.map((item) => (
                                <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                                    <div>
                                        <p className="font-medium">{item.name}</p>
                                        <p className="text-white/60">x{item.quantity}</p>
                                    </div>
                                    <p>{formatCurrency(item.price * item.quantity)}</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 space-y-3 border-t border-white/10 pt-4 text-sm">
                            <div className="flex items-center justify-between text-white/78">
                                <span>Subtotal</span>
                                <span>{formatCurrency(subtotal)}</span>
                            </div>
                            <div className="flex items-center justify-between text-white/78">
                                <span>{selectedShipping?.name ?? 'Entrega'}</span>
                                <span>{formatCurrency(selectedShipping?.price ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between text-base font-semibold">
                                <span>Total</span>
                                <span>{formatCurrency(total)}</span>
                            </div>
                        </div>
                        <Button type="button" onClick={() => void handleSubmit()} disabled={items.length === 0 || submitting || safePaymentGateways.length === 0} className="mt-6 h-12 w-full rounded-full bg-white text-slate-950 hover:bg-white/92">
                            {submitting ? 'Procesando...' : 'Crear pedido y continuar al pago'}
                        </Button>
                    </div>

                    <div className="rounded-[2rem] border border-slate-200 bg-white p-5 text-sm text-slate-600">
                        <p className="font-semibold text-slate-950">Como funciona ahora</p>
                        <div className="mt-4 space-y-3">
                            <p>El pedido se registra en estado pendiente de pago.</p>
                            <p>La confirmacion final depende del webhook de la pasarela.</p>
                            <p>La boleta o factura se genera solo cuando el pago sea aprobado.</p>
                        </div>
                    </div>

                    <Button asChild variant="outline" className="w-full rounded-full">
                        <a href="/tienda/carrito">Volver al carrito</a>
                    </Button>
                </aside>
            </div>
        </Shell>
    );
}
