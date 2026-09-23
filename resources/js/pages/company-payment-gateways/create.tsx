import { Head, router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import {
    buildCompanyPaymentGatewayPayload,
    CompanyPaymentGatewayForm,
    companyPaymentGatewayResolver,
    getDefaultCompanyPaymentGatewayValues,
} from '@/pages/company-payment-gateways/form';
import type { CompanyPaymentGatewayFormValues } from '@/pages/company-payment-gateways/form';
import { createCompanyPaymentGateway } from '@/services/company-payment-gateway.service';
import { fetchPaymentGateways } from '@/services/payment-gateway.service';
import type { BreadcrumbItem } from '@/types';
import type { PaymentGateway } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Config. pasarelas', href: '/company-payment-gateways' },
    { title: 'Nueva', href: '#' },
];

export default function CompanyPaymentGatewaysCreate() {
    const [gateways, setGateways] = useState<PaymentGateway[]>([]);
    const [loading, setLoading] = useState(true);
    const {
        control,
        register,
        setValue,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<CompanyPaymentGatewayFormValues>({
        resolver: companyPaymentGatewayResolver,
        defaultValues: getDefaultCompanyPaymentGatewayValues(),
    });
    const selectedGatewayId = useWatch({
        control,
        name: 'payment_gateway_id',
    });

    useEffect(() => {
        fetchPaymentGateways()
            .then((response) => setGateways(Array.isArray(response) ? response : []))
            .catch(() => toastError('Error al cargar pasarelas'))
            .finally(() => setLoading(false));
    }, []);

    const selectedGateway = useMemo(
        () => gateways.find((gateway) => gateway.id === selectedGatewayId) ?? null,
        [gateways, selectedGatewayId],
    );

    async function onSubmit(values: CompanyPaymentGatewayFormValues) {
        try {
            await createCompanyPaymentGateway(buildCompanyPaymentGatewayPayload(values, selectedGateway?.code ?? null, 'create'));
            toastSuccess('Configuracion creada correctamente.');
            router.visit('/company-payment-gateways', { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al guardar configuracion');
        }
    }

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Nueva configuracion de pasarela" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-72" />
                    <Skeleton className="h-[520px] max-w-4xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva configuracion de pasarela" />
            <div className="space-y-6 p-4">
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <CompanyPaymentGatewayForm
                        mode="create"
                        control={control}
                        register={register}
                        setValue={setValue}
                        errors={errors}
                        gateways={gateways}
                        selectedGateway={selectedGateway}
                        isSubmitting={isSubmitting}
                    />
                </form>
            </div>
        </AppLayout>
    );
}
