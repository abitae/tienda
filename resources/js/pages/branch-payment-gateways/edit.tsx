import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router } from '@inertiajs/react';
import { MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { ModuleCheckboxField } from '@/components/modules/module-fields';
import {
    ModuleForm,
    ModuleFormActions,
    ModuleFormSection,
    ModulePageIntro,
} from '@/components/modules/module-form';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import {
    fetchBranchPaymentGateway,
    updateBranchPaymentGateway,
} from '@/services/branch-payment-gateway.service';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Config. sucursal', href: '/branch-payment-gateways' },
    { title: 'Editar', href: '#' },
];

const schema = z.object({
    is_enabled: z.boolean().optional(),
    is_default: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function BranchPaymentGatewaysEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState('');

    const {
        control,
        handleSubmit,
        reset,
        formState: { isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { is_enabled: true, is_default: false },
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchBranchPaymentGateway(id)
            .then((response) => {
                setSummary(
                    `${response.company_payment_gateway?.payment_gateway?.name ?? 'Pasarela'} - ${response.company_payment_gateway?.environment ?? 'N/A'}`,
                );
                reset({
                    is_enabled: response.is_enabled,
                    is_default: response.is_default,
                });
            })
            .catch(() => toastError('No se pudo cargar la configuracion'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: FormValues) {
        if (!id) {
return;
}

        try {
            await updateBranchPaymentGateway(id, {
                is_enabled: values.is_enabled ?? true,
                is_default: values.is_default ?? false,
            });
            toastSuccess('Configuracion de sucursal actualizada correctamente.');
            router.visit('/branch-payment-gateways', { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al guardar configuracion');
        }
    }

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar configuracion por sucursal" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-72" />
                    <Skeleton className="h-[320px] max-w-4xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar configuracion por sucursal" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Pasarelas"
                    title="Editar configuracion por sucursal"
                    description="La configuracion por sucursal mantiene el mismo patron visual y operacional que el resto del modulo."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Vinculo por sucursal"
                        description="Controla disponibilidad y prioridad de una configuracion empresarial en una sede concreta."
                    >
                        <ModuleFormSection title="Resumen">
                            <div className="rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
                                <div className="mb-1 flex items-center gap-2 font-medium text-foreground">
                                    <MapPin className="h-4 w-4" />
                                    Configuracion vinculada
                                </div>
                                {summary || 'Sin resumen disponible'}
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection title="Estado">
                            <div className="grid gap-4 md:grid-cols-2">
                                <Controller
                                    name="is_enabled"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="is_enabled"
                                            label="Habilitada en la sucursal"
                                            description="La pasarela seguira disponible para cobros de esta sede."
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                                <Controller
                                    name="is_default"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="is_default"
                                            label="Default en la sucursal"
                                            description="Se mantendra como opcion principal de cobro para la sede."
                                            checked={field.value ?? false}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                            </div>
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref="/branch-payment-gateways"
                            submitLabel="Guardar cambios"
                            submittingLabel="Guardando cambios..."
                            isSubmitting={isSubmitting}
                        />
                    </ModuleForm>
                </form>
            </div>
        </AppLayout>
    );
}
