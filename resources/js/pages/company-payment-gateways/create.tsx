import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { CreditCard } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { fetchPaymentGateways } from '@/services/payment-gateway.service';
import { createCompanyPaymentGateway } from '@/services/company-payment-gateway.service';
import type { PaymentGateway } from '@/types/entities';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Field, FieldGroup, FieldSet, FieldLegend, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toastSuccess, toastError } from '@/lib/toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Config. pasarelas', href: '/company-payment-gateways' },
    { title: 'Nueva', href: '#' },
];

const ENVIRONMENTS = [
    { value: 'sandbox', label: 'Sandbox' },
    { value: 'production', label: 'Producción' },
];

export default function CompanyPaymentGatewaysCreate() {
    const [gateways, setGateways] = useState<PaymentGateway[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        payment_gateway_id: '',
        environment: 'sandbox',
        public_key: '',
        secret_key: '',
        access_token: '',
        api_key: '',
        merchant_code: '',
        hash_key: '',
        webhook_url: '',
        is_enabled: true,
        is_default: false,
    });

    useEffect(() => {
        fetchPaymentGateways()
            .then(setGateways)
            .catch(() => toastError('Error al cargar pasarelas'))
            .finally(() => setLoading(false));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload: Record<string, unknown> = {
                payment_gateway_id: Number(form.payment_gateway_id),
                environment: form.environment,
                is_enabled: form.is_enabled,
                is_default: form.is_default,
            };
            if (form.public_key) payload.public_key = form.public_key;
            if (form.secret_key) payload.secret_key = form.secret_key;
            if (form.access_token) payload.access_token = form.access_token;
            if (form.api_key) payload.api_key = form.api_key;
            if (form.merchant_code) payload.merchant_code = form.merchant_code;
            if (form.hash_key) payload.hash_key = form.hash_key;
            if (form.webhook_url) payload.webhook_url = form.webhook_url;
            await createCompanyPaymentGateway(payload);
            toastSuccess('Configuración creada');
            router.visit('/company-payment-gateways', { preserveScroll: true });
        } catch (err) {
            toastError(err instanceof Error ? err.message : 'Error al guardar');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva configuración pasarela" />
            <div className="p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            Nueva configuración
                        </CardTitle>
                        <CardDescription>Configura una pasarela de pago para tu empresa.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <p className="text-muted-foreground">Cargando pasarelas...</p>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <FieldSet>
                                    <FieldLegend>Datos</FieldLegend>
                                    <FieldGroup>
                                        <Field>
                                            <FieldLabel>Pasarela</FieldLabel>
                                            <Select
                                                value={form.payment_gateway_id}
                                                onValueChange={(v) => setForm((f) => ({ ...f, payment_gateway_id: v }))}
                                                required
                                            >
                                                <SelectTrigger><SelectValue placeholder="Selecciona" /></SelectTrigger>
                                                <SelectContent>
                                                    {gateways.map((g) => (
                                                        <SelectItem key={g.id} value={String(g.id)}>{g.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </Field>
                                        <Field>
                                            <FieldLabel>Entorno</FieldLabel>
                                            <Select
                                                value={form.environment}
                                                onValueChange={(v) => setForm((f) => ({ ...f, environment: v }))}
                                            >
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    {ENVIRONMENTS.map((o) => (
                                                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </Field>
                                        <Field>
                                            <FieldLabel>Clave pública (opcional)</FieldLabel>
                                            <Input
                                                value={form.public_key}
                                                onChange={(e) => setForm((f) => ({ ...f, public_key: e.target.value }))}
                                                placeholder="pk_..."
                                            />
                                        </Field>
                                        <Field>
                                            <FieldLabel>Clave secreta (opcional)</FieldLabel>
                                            <Input
                                                type="password"
                                                value={form.secret_key}
                                                onChange={(e) => setForm((f) => ({ ...f, secret_key: e.target.value }))}
                                                placeholder="••••••••"
                                            />
                                        </Field>
                                        <Field>
                                            <FieldLabel>Webhook URL (opcional)</FieldLabel>
                                            <Input
                                                value={form.webhook_url}
                                                onChange={(e) => setForm((f) => ({ ...f, webhook_url: e.target.value }))}
                                                placeholder="https://..."
                                            />
                                        </Field>
                                        <Field className="flex items-center gap-2">
                                            <Checkbox
                                                id="is_enabled"
                                                checked={form.is_enabled}
                                                onCheckedChange={(v) => setForm((f) => ({ ...f, is_enabled: v === true }))}
                                            />
                                            <FieldLabel htmlFor="is_enabled">Habilitada</FieldLabel>
                                        </Field>
                                        <Field className="flex items-center gap-2">
                                            <Checkbox
                                                id="is_default"
                                                checked={form.is_default}
                                                onCheckedChange={(v) => setForm((f) => ({ ...f, is_default: v === true }))}
                                            />
                                            <FieldLabel htmlFor="is_default">Por defecto</FieldLabel>
                                        </Field>
                                    </FieldGroup>
                                </FieldSet>
                                <div className="flex gap-2">
                                    <Button type="submit" disabled={submitting}>{submitting ? 'Guardando...' : 'Guardar'}</Button>
                                    <Button type="button" variant="outline" asChild><Link href="/company-payment-gateways">Cancelar</Link></Button>
                                </div>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
