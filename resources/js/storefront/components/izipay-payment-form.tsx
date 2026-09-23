import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

const SANDBOX_SDK_URL = 'https://sandbox-checkout.izipay.pe/payments/v1/js/index.js';
const PRODUCTION_SDK_URL = 'https://checkout.izipay.pe/payments/v1/js/index.js';

type IzipayCheckout = {
    LoadForm: (options: {
        authorization: string;
        keyRSA?: string | null;
        callbackResponse: (response: { code?: string }) => void;
    }) => void;
};

type IzipayCtor = new (options: { config: Record<string, unknown> }) => IzipayCheckout;

declare global {
    interface Window {
        Izipay?: IzipayCtor;
    }
}

type IzipayPaymentFormProps = {
    sandbox: boolean;
    sessionToken: string;
    merchantCode: string;
    transactionId: string;
    keyRsa?: string | null;
    orderNumber: string;
    amount: number;
    currency: string;
    buyerEmail?: string | null;
    onApproved: () => void;
    onError: (message: string) => void;
};

function loadIzipaySdk(sandbox: boolean): Promise<void> {
    const src = sandbox ? SANDBOX_SDK_URL : PRODUCTION_SDK_URL;

    return new Promise((resolve, reject) => {
        if (window.Izipay) {
            resolve();
            return;
        }

        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            existing.addEventListener('load', () => resolve(), { once: true });
            existing.addEventListener('error', () => reject(new Error('No se pudo cargar Izipay.')), { once: true });
            return;
        }

        const script = document.createElement('script');
        script.src = src;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('No se pudo cargar Izipay.'));
        document.body.appendChild(script);
    });
}

export function IzipayPaymentForm({
    sandbox,
    sessionToken,
    merchantCode,
    transactionId,
    keyRsa,
    orderNumber,
    amount,
    currency,
    buyerEmail,
    onApproved,
    onError,
}: IzipayPaymentFormProps) {
    const [ready, setReady] = useState(false);
    const [opening, setOpening] = useState(false);
    const checkoutRef = useRef<IzipayCheckout | null>(null);

    useEffect(() => {
        let cancelled = false;
        loadIzipaySdk(sandbox)
            .then(() => {
                if (!cancelled) {
                    setReady(true);
                }
            })
            .catch(() => onError('No pudimos cargar el formulario de Izipay.'));

        return () => {
            cancelled = true;
        };
    }, [onError, sandbox]);

    function openForm() {
        if (!window.Izipay || opening) {
            return;
        }

        setOpening(true);
        const checkout = checkoutRef.current ?? new window.Izipay({
            config: {
                transactionId,
                action: 'pay',
                merchantCode,
                order: {
                    orderNumber,
                    currency,
                    amount: amount.toFixed(2),
                    processType: 'AT',
                    merchantBuyerId: buyerEmail || orderNumber,
                    dateTimeTransaction: String(Date.now()),
                },
                billing: { email: buyerEmail || '' },
            },
        });
        checkoutRef.current = checkout;

        try {
            checkout.LoadForm({
                authorization: sessionToken,
                keyRSA: keyRsa,
                callbackResponse: (response) => {
                    setOpening(false);
                    if (response?.code === '00') {
                        onApproved();
                        return;
                    }
                    onError('El pago con Izipay no pudo completarse.');
                },
            });
        } catch (error) {
            setOpening(false);
            onError(error instanceof Error ? error.message : 'No pudimos abrir Izipay.');
        }
    }

    return (
        <Button type="button" disabled={!ready || opening} onClick={openForm} className="w-full">
            {ready ? 'Pagar con Izipay' : 'Cargando Izipay...'}
        </Button>
    );
}
