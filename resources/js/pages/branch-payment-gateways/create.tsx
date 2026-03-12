import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldSet, FieldLegend, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchBranches } from '@/services/branch.service';
import { fetchCompanyPaymentGateways } from '@/services/company-payment-gateway.service';
import { createBranchPaymentGateway } from '@/services/branch-payment-gateway.service';
import { toastSuccess, toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { PaymentGatewayBadge } from '@/components/payment-gateways';
import type { Branch } from '@/types/entities';
import type { CompanyPaymentGateway } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Config. pasarelas por sucursal', href: '/branch-payment-gateways' },
    { title: 'Nueva', href: '#' },
];

export default function BranchPaymentGatewaysCreate() {
    const [branches, setBranches] = useState<Branch[]>([]);
    const [companyGateways, setCompanyGateways] = useState<CompanyPaymentGateway[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        branch_id: '',
        company_payment_gateway_id: '',
        is_enabled: true,
        is_default: false,
    });

    useEffect(() => {
        Promise.all([
            fetchBranches({ per_page: 500 }).then((r) => setBranches(r.data)),
            fetchCompanyPaymentGateways({ per_page: 100 }).then((r) => setCompanyGateways(r.data)),
        ]).catch(() => toastError('Error al cargar datos')).finally(() => setLoading(false));
    }, []);

    const selectedCpg = form.company_payment_gateway_id
        ? companyGateways.find((g) => g.id === Number(form.company_payment_gateway_id))
        : null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.branch_id || !form.company_payment_gateway_id) {
            toastError('Selecciona sucursal y configuración de empresa');
            return;
        }
        setSubmitting(true);
        try {
            await createBranchPaymentGateway({
                branch_id: Number(form.branch_id),
                company_payment_gateway_id: Number(form.company_payment_gateway_id),
                is_enabled: form.is_enabled,
                is_default: form.is_default,
            });
            toastSuccess('Configuración por sucursal creada');
            router.visit('/branch-payment-gateways', { preserveScroll: true });
        } catch (err) {
            toastError(err instanceof Error ? err.message : 'Error al guardar');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Nueva config. por sucursal" />
                <div className="p-4"><Skeleton className="h-64 w-full" /></div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva configuración por sucursal" />
            <div className="p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            Nueva configuración por sucursal
                        </CardTitle>
                        <CardDescription>
                            Vincula una configuración de pasarela de empresa a una sucursal. La pasarela debe estar ya configurada a nivel empresa.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <FieldSet>
                                <FieldLegend>Datos</FieldLegend>
                                <FieldGroup>
                                    <Field>
                                        <FieldLabel>Sucursal</FieldLabel>
                                        <Select
                                            value={form.branch_id}
                                            onValueChange={(v) => setForm((f) => ({ ...f, branch_id: v }))}
                                            required
                                        >
                                            <SelectTrigger><SelectValue placeholder="Seleccionar sucursal" /></SelectTrigger>
                                            <SelectContent>
                                                {branches.map((b) => (
                                                    <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                    <Field>
                                        <FieldLabel>Configuración de empresa (pasarela)</FieldLabel>
                                        <Select
                                            value={form.company_payment_gateway_id}
                                            onValueChange={(v) => setForm((f) => ({ ...f, company_payment_gateway_id: v }))}
                                            required
                                        >
                                            <SelectTrigger><SelectValue placeholder="Seleccionar configuración empresa" /></SelectTrigger>
                                            <SelectContent>
                                                {companyGateways.map((cpg) => (
                                                    <SelectItem key={cpg.id} value={String(cpg.id)}>
                                                        {cpg.payment_gateway?.name ?? `Config #${cpg.id}`} · {cpg.environment}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {selectedCpg && (
                                            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                                                <PaymentGatewayBadge gateway={selectedCpg.payment_gateway} />
                                                <span>Configuración de empresa vinculada</span>
                                            </p>
                                        )}
                                    </Field>
                                    <Field className="flex items-center gap-2">
                                        <Checkbox
                                            id="is_enabled"
                                            checked={form.is_enabled}
                                            onCheckedChange={(v) => setForm((f) => ({ ...f, is_enabled: v === true }))}
                                        />
                                        <FieldLabel htmlFor="is_enabled">Habilitada en esta sucursal</FieldLabel>
                                    </Field>
                                    <Field className="flex items-center gap-2">
                                        <Checkbox
                                            id="is_default"
                                            checked={form.is_default}
                                            onCheckedChange={(v) => setForm((f) => ({ ...f, is_default: v === true }))}
                                        />
                                        <FieldLabel htmlFor="is_default">Usar como pasarela predeterminada en la sucursal</FieldLabel>
                                    </Field>
                                    <Field>
                                        <p className="text-muted-foreground text-sm">
                                            Si ya hay otra configuración marcada como predeterminada, se reemplazará.
                                        </p>
                                    </Field>
                                </FieldGroup>
                            </FieldSet>
                            <div className="flex gap-2">
                                <Button type="submit" disabled={submitting}>{submitting ? 'Guardando...' : 'Guardar'}</Button>
                                <Button type="button" variant="outline" asChild><Link href="/branch-payment-gateways">Cancelar</Link></Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
