import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { CreditCard } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchCompanyPaymentGateway, updateCompanyPaymentGateway } from '@/services/company-payment-gateway.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastSuccess, toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Field, FieldGroup, FieldSet, FieldLegend, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

const ENVIRONMENTS = [
    { value: 'sandbox', label: 'Sandbox' },
    { value: 'production', label: 'Producción' },
];

export default function CompanyPaymentGatewaysEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        environment: 'sandbox',
        public_key: '',
        webhook_url: '',
        is_enabled: true,
        is_default: false,
    });

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchCompanyPaymentGateway(id)
            .then((cpg) => {
                setForm({
                    environment: cpg.environment,
                    public_key: cpg.public_key ?? '',
                    webhook_url: cpg.webhook_url ?? '',
                    is_enabled: cpg.is_enabled,
                    is_default: cpg.is_default,
                });
            })
            .catch(() => toastError('No se pudo cargar'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Config. pasarelas', href: '/company-payment-gateways' },
        { title: 'Editar', href: '#' },
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        setSubmitting(true);
        try {
            await updateCompanyPaymentGateway(id, form);
            toastSuccess('Configuración actualizada');
            router.visit('/company-payment-gateways', { preserveScroll: true });
        } catch (err) {
            toastError(err instanceof Error ? err.message : 'Error al guardar');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar configuración" />
                <div className="p-4"><Skeleton className="h-64 w-full" /></div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar configuración pasarela" />
            <div className="p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            Editar configuración
                        </CardTitle>
                        <CardDescription>No rellenar claves si no quieres cambiarlas.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <FieldSet>
                                <FieldLegend>Datos</FieldLegend>
                                <FieldGroup>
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
                                            placeholder="pk_***"
                                        />
                                    </Field>
                                    <Field>
                                        <FieldLabel>Webhook URL</FieldLabel>
                                        <Input
                                            value={form.webhook_url}
                                            onChange={(e) => setForm((f) => ({ ...f, webhook_url: e.target.value }))}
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
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
