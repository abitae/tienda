type MercadoPagoInstance = {
    yape?: (options: { otp: string; phoneNumber: string }) => { create: () => Promise<string | { id?: string }> };
};

type MercadoPagoCtor = new (publicKey: string, options?: { locale?: string }) => MercadoPagoInstance;

declare global {
    interface Window {
        MercadoPago?: MercadoPagoCtor;
    }
}

function loadMercadoPagoCtor(): Promise<MercadoPagoCtor> {
    if (typeof window.MercadoPago === 'function') {
        return Promise.resolve(window.MercadoPago);
    }

    return new Promise((resolve, reject) => {
        const existing = document.querySelector('script[src*="sdk.mercadopago.com/js/v2"]');
        const onReady = () => {
            if (typeof window.MercadoPago === 'function') {
                resolve(window.MercadoPago);
                return;
            }
            reject(new Error('Mercado Pago aun no esta listo.'));
        };

        if (existing) {
            existing.addEventListener('load', onReady, { once: true });
            existing.addEventListener('error', () => reject(new Error('No se pudo cargar Mercado Pago.')), { once: true });
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://sdk.mercadopago.com/js/v2';
        script.async = true;
        script.onload = onReady;
        script.onerror = () => reject(new Error('No se pudo cargar Mercado Pago.'));
        document.head.appendChild(script);
    });
}

export async function createYapeToken(input: { publicKey: string; phoneNumber: string; otp: string }): Promise<string> {
    const MercadoPagoConstructor = await loadMercadoPagoCtor();
    const mp = new MercadoPagoConstructor(input.publicKey, { locale: 'es-PE' });

    if (typeof mp.yape !== 'function') {
        throw new Error('Yape no esta disponible en esta cuenta de Mercado Pago.');
    }

    const token = await mp.yape({ otp: input.otp, phoneNumber: input.phoneNumber }).create();

    if (typeof token === 'string' && token !== '') {
        return token;
    }

    if (token && typeof token.id === 'string' && token.id !== '') {
        return token.id;
    }

    throw new Error('No se pudo generar el token de Yape.');
}
