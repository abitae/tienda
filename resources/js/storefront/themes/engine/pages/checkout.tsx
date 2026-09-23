import { useCheckoutForm } from '@/storefront/core/use-checkout-form';
import { useStorefrontShell } from '@/storefront/theme-shell';
import { useThemeDefinition } from '@/storefront/themes/engine/use-theme';
import type { StorefrontGateway, StorefrontStoreInfo } from '@/storefront/types';

type CheckoutProps = {
    store: StorefrontStoreInfo;
    branches: Array<{ id: number; name: string }>;
    paymentGateways: StorefrontGateway[];
    shippingOptions: Array<{ id: string; name: string; price: number; eta: string }>;
};

export default function ThemedCheckout(props: CheckoutProps) {
    const Shell = useStorefrontShell();
    const theme = useThemeDefinition();
    const checkout = useCheckoutForm(props.paymentGateways, props.shippingOptions);
    const radius = theme.radius === '999px' ? '1rem' : theme.radius;
    const fieldStyle = {
        borderColor: theme.border,
        background: theme.dark ? theme.surfaceAlt : theme.card,
        color: theme.ink,
        borderRadius: radius,
    } as const;

    return (
        <Shell title="Checkout" store={props.store} branches={props.branches}>
            <div className="mb-8">
                <p className="text-xs uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
                    Checkout
                </p>
                <h1 className="mt-2 text-4xl font-semibold md:text-5xl" style={{ fontFamily: theme.displayFont || theme.fontFamily }}>
                    Finalizar pedido
                </h1>
            </div>

            <form
                className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]"
                onSubmit={(event) => {
                    event.preventDefault();
                    void checkout.submit();
                }}
            >
                <div className="space-y-4 border p-5 md:p-7" style={{ borderColor: theme.border, background: theme.card, borderRadius: radius }}>
                    <h2 className="text-xl font-semibold">Datos del comprador</h2>
                    <div className="grid gap-3 md:grid-cols-2">
                        <input className="border px-3 py-3 text-sm outline-none" style={fieldStyle} placeholder="Nombre" value={checkout.form.first_name} onChange={(event) => checkout.update('first_name', event.target.value)} />
                        <input className="border px-3 py-3 text-sm outline-none" style={fieldStyle} placeholder="Apellido" value={checkout.form.last_name} onChange={(event) => checkout.update('last_name', event.target.value)} />
                    </div>
                    <input className="w-full border px-3 py-3 text-sm outline-none" style={fieldStyle} placeholder="Correo" value={checkout.form.email} onChange={(event) => checkout.update('email', event.target.value)} />
                    <input className="w-full border px-3 py-3 text-sm outline-none" style={fieldStyle} placeholder="Telefono" value={checkout.form.phone} onChange={(event) => checkout.update('phone', event.target.value)} />
                    <textarea className="w-full border px-3 py-3 text-sm outline-none" style={fieldStyle} rows={3} placeholder="Direccion de entrega" value={checkout.form.shipping_address} onChange={(event) => checkout.update('shipping_address', event.target.value)} />
                    <select className="w-full border px-3 py-3 text-sm outline-none" style={fieldStyle} value={checkout.form.receipt_type} onChange={(event) => checkout.update('receipt_type', event.target.value)}>
                        <option value="boleta">Boleta</option>
                        <option value="factura">Factura</option>
                    </select>
                    {checkout.form.receipt_type === 'factura' ? (
                        <div className="grid gap-3 md:grid-cols-2">
                            <input className="border px-3 py-3 text-sm outline-none" style={fieldStyle} placeholder="RUC" value={checkout.form.document_number} onChange={(event) => { checkout.update('document_number', event.target.value); checkout.update('document_type', 'ruc'); }} />
                            <input className="border px-3 py-3 text-sm outline-none" style={fieldStyle} placeholder="Razon social" value={checkout.form.business_name} onChange={(event) => checkout.update('business_name', event.target.value)} />
                        </div>
                    ) : null}
                </div>

                <aside className="h-fit space-y-5 border p-5 md:p-7" style={{ borderColor: theme.border, background: theme.card, borderRadius: radius }}>
                    <div>
                        <h2 className="text-xl font-semibold">Envio</h2>
                        <div className="mt-3 space-y-2 text-sm">
                            {checkout.options.map((option) => (
                                <label key={option.id} className="flex cursor-pointer items-center justify-between border px-3 py-3" style={{ borderColor: theme.border, borderRadius: radius }}>
                                    <span>
                                        <input type="radio" className="mr-2" checked={checkout.shipping === option.id} onChange={() => checkout.setShipping(option.id)} />
                                        {option.name}
                                        <span className="mt-1 block text-xs" style={{ color: theme.muted }}>{option.eta}</span>
                                    </span>
                                    <span className="font-semibold">S/ {option.price.toFixed(2)}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold">Pago</h2>
                        <div className="mt-3 space-y-2 text-sm">
                            {checkout.gateways.map((gateway) => (
                                <label key={gateway.code} className="flex cursor-pointer items-center border px-3 py-3" style={{ borderColor: theme.border, borderRadius: radius }}>
                                    <input type="radio" className="mr-2" checked={checkout.gateway === gateway.code} onChange={() => checkout.setGateway(gateway.code)} />
                                    <span>
                                        <span className="font-semibold">{gateway.name}</span>
                                        {gateway.description ? <span className="mt-1 block text-xs" style={{ color: theme.muted }}>{gateway.description}</span> : null}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <div className="border-t pt-4 text-sm" style={{ borderColor: theme.border }}>
                        <div className="flex justify-between"><span style={{ color: theme.muted }}>Subtotal</span><span>S/ {checkout.subtotal.toFixed(2)}</span></div>
                        <div className="mt-2 flex justify-between"><span style={{ color: theme.muted }}>Envio</span><span>S/ {(checkout.selectedShipping?.price ?? 0).toFixed(2)}</span></div>
                        <div className="mt-3 flex justify-between text-base font-semibold">
                            <span>Total</span>
                            <span style={{ color: 'var(--storefront-accent)' }}>S/ {checkout.total.toFixed(2)}</span>
                        </div>
                    </div>
                    <button type="submit" disabled={checkout.submitting} className="sf-btn-press sf-focus-ring w-full px-5 py-3 text-sm font-semibold disabled:opacity-60" style={{ background: 'var(--storefront-accent)', color: theme.dark ? '#020617' : '#fff', borderRadius: theme.radius }}>
                        {checkout.submitting ? 'Procesando...' : 'Confirmar pedido'}
                    </button>
                </aside>
            </form>
        </Shell>
    );
}
