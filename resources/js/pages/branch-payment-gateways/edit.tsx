import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchBranchPaymentGateway, updateBranchPaymentGateway } from '@/services/branch-payment-gateway.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastSuccess, toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Field, FieldGroup, FieldSet, FieldLegend, FieldLabel } from '@/components/ui/field';
import { Checkbox } from '@/components/ui/checkbox';

export default function BranchPaymentGatewaysEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({ is_enabled: true, is_default: false });

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchBranchPaymentGateway(id)
            .then((bpg) => setForm({ is_enabled: bpg.is_enabled, is_default: bpg.is_default }))
            .catch(() => toastError('No se pudo cargar'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Config. sucursal', href: '/branch-payment-gateways' },
        { title: 'Editar', href: '#' },
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        setSubmitting(true);
        try {
            await updateBranchPaymentGateway(id, form);
            toastSuccess('Configuración actualizada');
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
                <Head title="Editar" />
                <div className="p-4"><Skeleton className="h-64 w-full" /></div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar configuración sucursal" />
            <div className="p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            Editar configuración
                        </CardTitle>
                        <CardDescription>Pasarela por sucursal.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <FieldSet>
                                <FieldLegend>Opciones</FieldLegend>
                                <FieldGroup>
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
                                <Button type="button" variant="outline" asChild><Link href="/branch-payment-gateways">Cancelar</Link></Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
