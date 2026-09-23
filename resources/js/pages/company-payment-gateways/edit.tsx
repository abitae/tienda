import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import {
    buildCompanyPaymentGatewayPayload,
    CompanyPaymentGatewayForm,
    companyPaymentGatewayResolver,
    getDefaultCompanyPaymentGatewayValues,
    mapCompanyPaymentGatewayToFormValues,
} from '@/pages/company-payment-gateways/form';
import type { CompanyPaymentGatewayFormValues } from '@/pages/company-payment-gateways/form';
import { fetchCompanyPaymentGateway, updateCompanyPaymentGateway } from '@/services/company-payment-gateway.service';
import type { BreadcrumbItem } from '@/types';
import type { PaymentGateway } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Config. pasarelas', href: '/company-payment-gateways' },
    { title: 'Editar', href: '#' },
];

export default function CompanyPaymentGatewaysEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);
    const [gateway, setGateway] = useState<PaymentGateway | null>(null);
    const {
        control,
        register,
        setValue,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<CompanyPaymentGatewayFormValues>({
        resolver: companyPaymentGatewayResolver,
        defaultValues: getDefaultCompanyPaymentGatewayValues(),
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchCompanyPaymentGateway(id)
            .then((response) => {
                setGateway(response.payment_gateway ?? null);
                reset(mapCompanyPaymentGatewayToFormValues(response));
            })
            .catch(() => toastError('No se pudo cargar la configuracion'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: CompanyPaymentGatewayFormValues) {
        if (!id) {
            return;
        }

        try {
            await updateCompanyPaymentGateway(id, buildCompanyPaymentGatewayPayload(values, gateway?.code ?? null, 'edit'));
            toastSuccess('Configuracion actualizada correctamente.');
            router.visit('/company-payment-gateways', { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al guardar configuracion');
        }
    }

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar configuracion de pasarela" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-72" />
                    <Skeleton className="h-[520px] max-w-4xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar configuracion de pasarela" />
            <div className="space-y-6 p-4">
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <CompanyPaymentGatewayForm
                        mode="edit"
                        control={control}
                        register={register}
                        setValue={setValue}
                        errors={errors}
                        gateways={gateway ? [gateway] : []}
                        selectedGateway={gateway}
                        isSubmitting={isSubmitting}
                    />
                </form>
            </div>
        </AppLayout>
    );
}
