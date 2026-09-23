import { initMercadoPago, Payment } from '@mercadopago/sdk-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createYapeToken } from '@/storefront/lib/yape-token';
import { processStorefrontMercadoPagoCharge } from '@/storefront/services/storefront-cart.service';

type MercadoPagoPaymentFormProps = {
    orderId: number;
    paymentIntentId: number;
    amount: number;
    currency?: string | null;
    buyerEmail?: string | null;
    publicKey: string;
    preferenceId: string;
    checkoutUrl?: string | null;
    onPaid: (message: string) => void;
    onError: (message: string) => void;
};

export function MercadoPagoPaymentForm({
    orderId,
    paymentIntentId,
    amount,
    currency,
    buyerEmail,
    publicKey,
    preferenceId,
    checkoutUrl,
    onPaid,
    onError,
}: MercadoPagoPaymentFormProps) {
    const yapeAvailable = (currency || 'PEN').toUpperCase() === 'PEN';
    const [method, setMethod] = useState<'card' | 'yape'>(yapeAvailable ? 'yape' : 'card');
    const [ready, setReady] = useState(false);
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        initMercadoPago(publicKey, { locale: 'es-PE' });
        setReady(true);
    }, [publicKey]);

    async function charge(formData: Record<string, unknown>) {
        const result = await processStorefrontMercadoPagoCharge(orderId, {
            payment_intent_id: paymentIntentId,
            form_data: formData,
        });
        onPaid(result.message || 'Mercado Pago recibio la operacion.');
    }

    async function submitYape() {
        setSubmitting(true);
        try {
            const token = await createYapeToken({ publicKey, phoneNumber: phone, otp });
            await charge({
                token,
                payment_method_id: 'yape',
                installments: 1,
                payer: { email: buyerEmail || undefined },
            });
        } catch (error) {
            onError(error instanceof Error ? error.message : 'No se pudo procesar Yape.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-4">
            {yapeAvailable ? (
                <div className="flex gap-2">
                    <Button type="button" variant={method === 'yape' ? 'default' : 'outline'} onClick={() => setMethod('yape')}>
                        Yape
                    </Button>
                    <Button type="button" variant={method === 'card' ? 'default' : 'outline'} onClick={() => setMethod('card')}>
                        Tarjeta
                    </Button>
                </div>
            ) : null}
            {method === 'yape' && yapeAvailable ? (
                <div className="space-y-3">
                    <div className="space-y-2">
                        <Label htmlFor="yape-phone">Celular Yape</Label>
                        <Input id="yape-phone" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="999999999" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="yape-otp">Codigo de aprobacion</Label>
                        <Input id="yape-otp" value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="6 digitos" />
                    </div>
                    <Button type="button" disabled={submitting} onClick={() => void submitYape()} className="w-full">
                        {submitting ? 'Procesando...' : 'Pagar con Yape'}
                    </Button>
                </div>
            ) : ready ? (
                <Payment
                    initialization={{ amount, preferenceId }}
                    customization={{ paymentMethods: { creditCard: 'all', debitCard: 'all', mercadoPago: 'all' } }}
                    onSubmit={async ({ formData }) => {
                        try {
                            await charge(formData as unknown as Record<string, unknown>);
                        } catch (error) {
                            onError(error instanceof Error ? error.message : 'No se pudo procesar el pago.');
                        }
                    }}
                    onError={() => onError('El formulario de Mercado Pago no pudo cargar.')}
                />
            ) : null}
            {checkoutUrl ? (
                <a href={checkoutUrl} target="_blank" rel="noreferrer" className="block text-center text-sm underline">
                    Pagar en Mercado Pago
                </a>
            ) : null}
        </div>
    );
}
