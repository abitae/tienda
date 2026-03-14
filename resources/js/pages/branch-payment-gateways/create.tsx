import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router } from '@inertiajs/react';
import { MapPin } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import {
    ModuleCheckboxField,
    ModuleField,
} from '@/components/modules/module-fields';
import {
    ModuleForm,
    ModuleFormActions,
    ModuleFormSection,
    ModulePageIntro,
} from '@/components/modules/module-form';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { createBranchPaymentGateway } from '@/services/branch-payment-gateway.service';
import { fetchBranches } from '@/services/branch.service';
import { fetchCompanyPaymentGateways } from '@/services/company-payment-gateway.service';
import type { BreadcrumbItem } from '@/types';
import type { Branch, CompanyPaymentGateway } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Config. pasarelas por sucursal', href: '/branch-payment-gateways' },
    { title: 'Nueva', href: '#' },
];

const schema = z.object({
    branch_id: z.number().min(1, 'Seleccione una sucursal'),
    company_payment_gateway_id: z.number().min(1, 'Seleccione una configuracion empresarial'),
    is_enabled: z.boolean().optional(),
    is_default: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function BranchPaymentGatewaysCreate() {
    const [branches, setBranches] = useState<Branch[]>([]);
    const [companyGateways, setCompanyGateways] = useState<CompanyPaymentGateway[]>([]);
    const [loading, setLoading] = useState(true);

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            branch_id: 0,
            company_payment_gateway_id: 0,
            is_enabled: true,
            is_default: false,
        },
    });

    useEffect(() => {
        Promise.all([
            fetchBranches({ per_page: 500 }).then((response) => setBranches(response.data)),
            fetchCompanyPaymentGateways({ per_page: 100 }).then((response) => setCompanyGateways(response.data)),
        ])
            .catch(() => toastError('Error al cargar datos'))
            .finally(() => setLoading(false));
    }, []);

    const companyPaymentGatewayId = useWatch({
        control,
        name: 'company_payment_gateway_id',
    });

    const selectedCompanyGateway = useMemo(() => {
        const companyGatewayId = companyPaymentGatewayId;

        return companyGateways.find((item) => item.id === companyGatewayId) ?? null;
    }, [companyGateways, companyPaymentGatewayId]);

    async function onSubmit(values: FormValues) {
        try {
            await createBranchPaymentGateway({
                branch_id: values.branch_id,
                company_payment_gateway_id: values.company_payment_gateway_id,
                is_enabled: values.is_enabled ?? true,
                is_default: values.is_default ?? false,
            });
            toastSuccess('Configuracion por sucursal creada correctamente.');
            router.visit('/branch-payment-gateways', { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al guardar configuracion');
        }
    }

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Nueva configuracion por sucursal" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-72" />
                    <Skeleton className="h-[420px] max-w-4xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva configuracion por sucursal" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Pasarelas"
                    title="Nueva configuracion por sucursal"
                    description="Relaciona una pasarela empresarial con una sucursal usando el mismo patron del resto del modulo."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Vinculo por sucursal"
                        description="Asocia configuraciones empresariales a una sede operativa concreta."
                    >
                        <ModuleFormSection
                            title="Relacion"
                            description="La sucursal toma una configuracion ya definida a nivel empresa."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Sucursal" required error={errors.branch_id?.message}>
                                    <Controller
                                        name="branch_id"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value ? String(field.value) : ''}
                                                onValueChange={(value) => field.onChange(Number(value))}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccionar sucursal" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {branches.map((branch) => (
                                                        <SelectItem key={branch.id} value={String(branch.id)}>
                                                            {branch.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </ModuleField>
                                <ModuleField
                                    label="Configuracion empresarial"
                                    required
                                    error={errors.company_payment_gateway_id?.message}
                                >
                                    <Controller
                                        name="company_payment_gateway_id"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value ? String(field.value) : ''}
                                                onValueChange={(value) => field.onChange(Number(value))}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccionar configuracion" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {companyGateways.map((item) => (
                                                        <SelectItem key={item.id} value={String(item.id)}>
                                                            {(item.payment_gateway?.name ?? `Config #${item.id}`) + ' - ' + item.environment}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </ModuleField>
                            </div>
                            {selectedCompanyGateway ? (
                                <div className="rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
                                    <div className="mb-1 flex items-center gap-2 font-medium text-foreground">
                                        <MapPin className="h-4 w-4" />
                                        {selectedCompanyGateway.payment_gateway?.name ?? 'Configuracion empresarial'}
                                    </div>
                                    Esta sucursal usara el entorno <strong>{selectedCompanyGateway.environment}</strong>.
                                </div>
                            ) : null}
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
                                            description="La pasarela podra ser usada por la sucursal seleccionada."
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
                                            description="Sera la opcion inicial de cobro para esta sede."
                                            checked={field.value ?? false}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                            </div>
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref="/branch-payment-gateways"
                            submitLabel="Guardar configuracion"
                            submittingLabel="Guardando configuracion..."
                            isSubmitting={isSubmitting}
                        />
                    </ModuleForm>
                </form>
            </div>
        </AppLayout>
    );
}
