import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useState } from 'react';
import { useStorefrontCart } from '@/storefront/context/storefront-cart-context';
import { defaultStorefrontPageProps } from '@/storefront/defaults';
import { storefrontError, storefrontSuccessModal, storefrontValidation } from '@/storefront/feedback';
import { submitStorefrontCheckout } from '@/storefront/services/storefront-cart.service';
import type { StorefrontGateway, StorefrontPageProps } from '@/storefront/types';

type ShippingOption = { id: string; name: string; price: number; eta: string };

export function useCheckoutForm(paymentGateways: StorefrontGateway[], shippingOptions: ShippingOption[]) {
    const { props } = usePage<StorefrontPageProps>();
    const customer = props.storefrontAuth?.customer;
    const { cart, items, subtotal, branchId, clearCart } = useStorefrontCart();
    const gateways = paymentGateways ?? defaultStorefrontPageProps.paymentGateways;
    const options = shippingOptions ?? [];
    const [shipping, setShipping] = useState(options[0]?.id ?? 'express');
    const [gateway, setGateway] = useState(gateways[0]?.code ?? '');
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        first_name: customer?.first_name ?? '',
        last_name: customer?.last_name ?? '',
        business_name: customer?.business_name ?? '',
        email: customer?.email ?? '',
        phone: customer?.phone ?? '',
        document_type: customer?.document_type ?? 'dni',
        document_number: customer?.document_number ?? '',
        shipping_address: '',
        billing_address: '',
        notes: '',
        receipt_type: 'boleta',
    });
    const selectedShipping = options.find((item) => item.id === shipping) ?? options[0];
    const total = subtotal + (selectedShipping?.price ?? 0);

    function update(field: keyof typeof form, value: string) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    async function submit() {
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
        if (form.receipt_type === 'factura' && (form.document_type !== 'ruc' || !/^\d{11}$/.test(form.document_number) || !form.business_name.trim())) {
            await storefrontValidation('La factura requiere RUC de 11 digitos y razon social.', 'Datos de facturacion');
            return;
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
            await storefrontSuccessModal(`Tu pedido ${result.order_number} quedo pendiente de pago.`, 'Pedido pendiente de pago', 'Ver pedido');
            const target = result.payment_intent?.gateway_code === 'culqi' && result.payment_intent?.checkout
                ? `${result.pending_order_url}?autostart=1`
                : result.pending_order_url;
            router.visit(target);
        } catch (error) {
            if (axios.isAxiosError<{ message?: string; errors?: Record<string, string[]> }>(error)) {
                const errors = error.response?.data?.errors;
                const firstError = errors ? Object.values(errors).flat()[0] : null;
                await storefrontError(firstError || error.response?.data?.message || 'No se pudo completar el checkout.');
            } else {
                await storefrontError('No se pudo completar el checkout.');
            }
        } finally {
            setSubmitting(false);
        }
    }

    return { items, subtotal, total, form, update, shipping, setShipping, gateway, setGateway, gateways, options, selectedShipping, submitting, submit };
}
