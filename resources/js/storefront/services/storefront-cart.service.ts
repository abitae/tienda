import axios from 'axios';
import type { StorefrontCartState, StorefrontCulqiCheckoutConfig } from '@/storefront/types';

type CartResponse = {
    data: {
        id: number;
        branch_id?: number | null;
        subtotal: number;
        tax_total: number;
        discount_total: number;
        total: number;
        items: Array<{
            id: number;
            product_id: number;
            name: string;
            slug: string;
            image?: string | null;
            quantity: number;
            unit_price: number;
            subtotal: number;
            total: number;
            stock?: number | null;
        }>;
    };
};

export type StorefrontCheckoutPayload = {
    cart_id?: number | null;
    branch_id?: number | null;
    first_name: string;
    last_name?: string;
    business_name?: string;
    email: string;
    phone: string;
    document_type?: string;
    document_number?: string;
    shipping_address: string;
    billing_address?: string;
    notes?: string;
    payment_method?: string;
    receipt_type?: string;
    create_payment_intent?: boolean;
};

export type StorefrontCheckoutResponse = {
    order_id: number;
    order_number: string;
    status: string;
    total: number;
    payment_status: string;
    pending_order_url: string;
    payment_intent?: {
        id: number;
        status: string;
        gateway_code?: string | null;
        checkout_url?: string | null;
        checkout?: StorefrontCulqiCheckoutConfig | null;
        gateway?: string | null;
        expires_at?: string | null;
    } | null;
    message?: string | null;
};

function mapCart(response: CartResponse): StorefrontCartState {
    return {
        id: response.data.id,
        branch_id: response.data.branch_id,
        subtotal: response.data.subtotal,
        tax_total: response.data.tax_total,
        discount_total: response.data.discount_total,
        total: response.data.total,
        items: response.data.items.map((item) => ({
            id: item.id,
            productId: item.product_id,
            name: item.name,
            slug: item.slug,
            price: item.unit_price,
            image: item.image,
            quantity: item.quantity,
            maxQuantity: item.stock ?? undefined,
        })),
    };
}

export async function fetchStorefrontCart(branchId?: number | null): Promise<StorefrontCartState> {
    const response = await axios.get<CartResponse>('/tienda/api/cart', {
        params: branchId ? { branch_id: branchId } : undefined,
    });

    return mapCart(response.data);
}

export async function addStorefrontCartItem(productId: number, quantity: number, branchId?: number | null): Promise<StorefrontCartState> {
    const response = await axios.post<CartResponse>('/tienda/api/cart/items', {
        product_id: productId,
        quantity,
        branch_id: branchId,
    });

    return mapCart(response.data);
}

export async function updateStorefrontCartItem(cartItemId: number, quantity: number): Promise<StorefrontCartState> {
    const response = await axios.patch<CartResponse>(`/tienda/api/cart/items/${cartItemId}`, { quantity });

    return mapCart(response.data);
}

export async function removeStorefrontCartItem(cartItemId: number): Promise<StorefrontCartState> {
    const response = await axios.delete<CartResponse>(`/tienda/api/cart/items/${cartItemId}`);

    return mapCart(response.data);
}

export async function clearStorefrontCart(): Promise<StorefrontCartState> {
    const response = await axios.delete<CartResponse>('/tienda/api/cart');

    return mapCart(response.data);
}

export async function submitStorefrontCheckout(payload: StorefrontCheckoutPayload): Promise<StorefrontCheckoutResponse> {
    const response = await axios.post<{ data: StorefrontCheckoutResponse }>('/tienda/api/checkout', payload);

    return response.data.data;
}

export async function retryStorefrontPayment(orderId: number): Promise<StorefrontCheckoutResponse> {
    const response = await axios.post<{ data: StorefrontCheckoutResponse }>(`/tienda/api/orders/${orderId}/payment-intents`);

    return response.data.data;
}

export async function processStorefrontMercadoPagoCharge(orderId: number, payload: {
    payment_intent_id: number;
    form_data: Record<string, unknown>;
}): Promise<StorefrontCheckoutResponse> {
    const response = await axios.post<{ data: StorefrontCheckoutResponse }>(`/tienda/api/orders/${orderId}/mercadopago/charge`, payload);

    return response.data.data;
}

export async function processStorefrontCulqiCharge(orderId: number, payload: {
    payment_intent_id: number;
    token_id: string;
    installments?: number;
}): Promise<StorefrontCheckoutResponse> {
    const response = await axios.post<{ data: StorefrontCheckoutResponse }>(`/tienda/api/orders/${orderId}/culqi/charge`, payload);

    return response.data.data;
}
