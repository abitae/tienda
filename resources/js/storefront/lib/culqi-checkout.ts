import type { StorefrontCulqiCheckoutConfig } from '@/storefront/types';

type CulqiActionHandler = {
    onToken: (tokenId: string) => Promise<void> | void;
    onOrder?: (orderId: string) => Promise<void> | void;
    onClose?: () => void;
    onError?: (message: string) => Promise<void> | void;
};

type CulqiCheckoutOverrides = {
    options?: Record<string, unknown>;
    appearance?: Record<string, unknown>;
};

type CulqiCheckoutInstance = {
    token?: { id?: string };
    order?: { id?: string };
    error?: { user_message?: string; merchant_message?: string };
    culqi?: () => void;
    open: () => void;
    close?: () => void;
};

declare global {
    interface Window {
        CulqiCheckout?: new (publicKey: string, config: Record<string, unknown>) => CulqiCheckoutInstance;
    }
}

let culqiScriptPromise: Promise<void> | null = null;

function loadCulqiScript(scriptUrl: string): Promise<void> {
    if (window.CulqiCheckout) {
        return Promise.resolve();
    }

    if (culqiScriptPromise) {
        return culqiScriptPromise;
    }

    culqiScriptPromise = new Promise((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>(`script[src="${scriptUrl}"]`);

        if (existing) {
            existing.addEventListener('load', () => resolve(), { once: true });
            existing.addEventListener('error', () => reject(new Error('No se pudo cargar Culqi Checkout.')), { once: true });

            return;
        }

        const script = document.createElement('script');
        script.src = scriptUrl;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('No se pudo cargar Culqi Checkout.'));
        document.head.appendChild(script);
    });

    return culqiScriptPromise;
}

export async function openCulqiCheckout(
    config: StorefrontCulqiCheckoutConfig,
    handlers: CulqiActionHandler,
    overrides: CulqiCheckoutOverrides = {},
): Promise<void> {
    await loadCulqiScript(config.script_url);

    if (!window.CulqiCheckout) {
        throw new Error('Culqi Checkout no esta disponible en esta pagina.');
    }

    const checkout = new window.CulqiCheckout(config.public_key, {
        settings: config.settings,
        options: {
            ...(config.options ?? {}),
            ...(overrides.options ?? {}),
        },
        client: config.client ?? {},
        appearance: {
            ...(config.appearance ?? {}),
            ...(overrides.appearance ?? {}),
        },
    });

    checkout.culqi = async () => {
        if (checkout.token?.id) {
            await handlers.onToken(checkout.token.id);

            return;
        }

        if (checkout.order?.id) {
            await handlers.onOrder?.(checkout.order.id);

            return;
        }

        if (checkout.error) {
            await handlers.onError?.(checkout.error.user_message ?? checkout.error.merchant_message ?? 'No se pudo completar el flujo con Culqi.');

            return;
        }

        handlers.onClose?.();
    };

    checkout.open();
}
