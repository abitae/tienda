import { CreditCard, Landmark, QrCode, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { StorefrontCulqiCheckoutConfig } from '@/storefront/types';

type CulqiPaymentFormProps = {
    checkout: StorefrontCulqiCheckoutConfig;
    orderNumber: string;
    amount: number;
    loading?: boolean;
    onStart: () => void;
};

function methodLabel(code: string): string {
    return {
        tarjeta: 'Tarjetas',
        yape: 'Yape',
        bancaMovil: 'PagoEfectivo',
        agente: 'Agentes',
        billetera: 'Billeteras',
        cuotealo: 'Cuotealo',
    }[code] ?? code;
}

function formatCurrency(value: number, currency = 'PEN'): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency }).format(value / 100);
}

export function CulqiPaymentForm({ checkout, orderNumber, amount, loading = false, onStart }: CulqiPaymentFormProps) {
    const paymentMethods = checkout.options?.paymentMethods ?? {};
    const paymentMethodsSort = checkout.options?.paymentMethodsSort ?? Object.keys(paymentMethods);
    const enabledMethods = paymentMethodsSort.filter((key) => paymentMethods[key]);
    const embedMode = checkout.embed ?? true;

    return (
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
            <div className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-slate-900" />
                <p className="font-semibold text-slate-950">Formulario seguro Culqi</p>
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-600">
                Completa el pago de <span className="font-semibold text-slate-950">{orderNumber}</span> usando el checkout seguro de
                Culqi. La confirmacion final del pedido llegara por webhook.
            </p>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                    <p className="text-slate-500">Importe</p>
                    <p className="mt-2 font-semibold text-slate-950">{formatCurrency(amount, checkout.settings.currency)}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                    <p className="text-slate-500">Canales</p>
                    <p className="mt-2 font-semibold text-slate-950">{enabledMethods.length || 1}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                    <p className="text-slate-500">Modo</p>
                    <p className="mt-2 font-semibold text-slate-950">{embedMode ? 'Embebido' : 'Modal'}</p>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
                {enabledMethods.map((method) => (
                    <span key={method} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700">
                        {method === 'tarjeta' ? <CreditCard className="size-3.5" /> : null}
                        {method === 'yape' ? <QrCode className="size-3.5" /> : null}
                        {method === 'bancaMovil' || method === 'agente' ? <Landmark className="size-3.5" /> : null}
                        {methodLabel(method)}
                    </span>
                ))}
            </div>

            <div className="mt-6 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-50">
                <div className="border-b border-slate-200 px-4 py-3">
                    <p className="text-sm font-semibold text-slate-950">Checkout del cliente</p>
                    <p className="mt-1 text-xs text-slate-500">
                        Si tu configuración usa modo embebido, el formulario se cargará aquí. Si no, se abrirá el modal oficial de Culqi.
                    </p>
                </div>
                <div id="culqi-checkout-container" className="min-h-[420px] bg-white" />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                    Email del cliente: <span className="font-medium text-slate-700">{checkout.client?.email || 'No definido'}</span>
                </p>
                <Button type="button" onClick={onStart} disabled={loading} className="rounded-full px-6">
                    {loading ? 'Abriendo formulario...' : 'Pagar con Culqi'}
                </Button>
            </div>
        </div>
    );
}
