import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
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
import { Input } from '@/components/ui/input';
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
import { useRouteId } from '@/lib/use-route-id';
import { fetchCoupon, updateCoupon } from '@/services/coupon.service';
import type { CouponFormData } from '@/services/coupon.service';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Cupones', href: '/coupons' },
    { title: 'Editar', href: '#' },
];

const schema = z
    .object({
        code: z.string().trim().min(1, 'Codigo requerido').max(50),
        type: z.enum(['fixed', 'percentage']),
        value: z.coerce.number().min(0, 'El valor debe ser mayor o igual a 0'),
        min_order_amount: z.coerce.number().min(0).nullable().optional().or(z.literal('')),
        max_discount_amount: z.coerce.number().min(0).nullable().optional().or(z.literal('')),
        usage_limit: z.coerce.number().int().min(1).nullable().optional().or(z.literal('')),
        starts_at: z.string().optional().or(z.literal('')),
        ends_at: z.string().optional().or(z.literal('')),
        is_active: z.boolean().optional(),
    })
    .refine((values) => !values.starts_at || !values.ends_at || values.ends_at >= values.starts_at, {
        path: ['ends_at'],
        message: 'La fecha final debe ser igual o posterior a la inicial',
    });

type FormValues = z.input<typeof schema>;
type FormSubmitValues = z.output<typeof schema>;

function toNullableNumber(value: unknown): number | null {
    if (value === '' || value == null || Number.isNaN(value)) {
return null;
}

    const parsed = Number(value);

    return Number.isFinite(parsed) ? parsed : null;
}

function toDateInput(value?: string | null): string {
    if (!value) {
return '';
}

    return value.slice(0, 10);
}

export default function CouponsEdit() {
    const id = useRouteId(1);
    const [coupon, setCoupon] = useState<Awaited<ReturnType<typeof fetchCoupon>> | null>(null);
    const [loading, setLoading] = useState(true);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormValues, unknown, FormSubmitValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            code: '',
            type: 'percentage',
            value: 0,
            min_order_amount: null,
            max_discount_amount: null,
            usage_limit: null,
            starts_at: '',
            ends_at: '',
            is_active: true,
        },
    });

    const type = useWatch({
        control,
        name: 'type',
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        fetchCoupon(id)
            .then((response) => {
                setCoupon(response);
                reset({
                    code: response.code,
                    type: response.type as FormValues['type'],
                    value: Number(response.value),
                    min_order_amount: response.min_order_amount != null ? Number(response.min_order_amount) : null,
                    max_discount_amount: response.max_discount_amount != null ? Number(response.max_discount_amount) : null,
                    usage_limit: response.usage_limit ?? null,
                    starts_at: toDateInput(response.starts_at),
                    ends_at: toDateInput(response.ends_at),
                    is_active: response.is_active ?? true,
                });
            })
            .catch(() => toastError('Error al cargar cupon'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: FormSubmitValues) {
        if (!id) {
return;
}

        try {
            const payload: Partial<CouponFormData> = {
                code: values.code,
                type: values.type,
                value: values.value,
                min_order_amount: toNullableNumber(values.min_order_amount),
                max_discount_amount: toNullableNumber(values.max_discount_amount),
                usage_limit: toNullableNumber(values.usage_limit),
                starts_at: values.starts_at || undefined,
                ends_at: values.ends_at || undefined,
                is_active: values.is_active ?? true,
            };
            await updateCoupon(id, payload);
            toastSuccess('Cupon actualizado correctamente.');
            router.visit(`/coupons/${id}`, { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al actualizar cupon');
        }
    }

    if (loading || !coupon) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar cupon" />
                <div className="space-y-4 p-4">
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-[520px] max-w-4xl" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Editar: ${coupon.code}`} />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Comercial"
                    title="Editar cupon"
                    description="Altas y ediciones comparten reglas de negocio y estructura visual para evitar divergencias."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de cupon"
                        description="Actualiza descuento, restricciones y vigencia con validaciones consistentes."
                    >
                        <ModuleFormSection title="Descuento">
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Codigo" htmlFor="code" required error={errors.code?.message}>
                                    <Input id="code" {...register('code')} />
                                </ModuleField>
                                <ModuleField label="Tipo" required error={errors.type?.message}>
                                    <Controller
                                        name="type"
                                        control={control}
                                        render={({ field }) => (
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="percentage">Porcentaje</SelectItem>
                                                    <SelectItem value="fixed">Monto fijo</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </ModuleField>
                                <ModuleField
                                    label={type === 'percentage' ? 'Porcentaje de descuento' : 'Monto de descuento'}
                                    htmlFor="value"
                                    required
                                    error={errors.value?.message}
                                >
                                    <Input id="value" type="number" step="0.01" min={0} {...register('value')} />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection title="Restricciones">
                            <div className="grid gap-4 md:grid-cols-3">
                                <ModuleField label="Compra minima" htmlFor="min_order_amount" error={errors.min_order_amount?.message}>
                                    <Input id="min_order_amount" type="number" step="0.01" min={0} {...register('min_order_amount')} />
                                </ModuleField>
                                <ModuleField
                                    label="Descuento maximo"
                                    htmlFor="max_discount_amount"
                                    error={errors.max_discount_amount?.message}
                                >
                                    <Input id="max_discount_amount" type="number" step="0.01" min={0} {...register('max_discount_amount')} />
                                </ModuleField>
                                <ModuleField label="Limite de usos" htmlFor="usage_limit" error={errors.usage_limit?.message}>
                                    <Input id="usage_limit" type="number" min={1} {...register('usage_limit')} />
                                </ModuleField>
                            </div>
                        </ModuleFormSection>

                        <ModuleFormSection title="Vigencia">
                            <div className="grid gap-4 md:grid-cols-2">
                                <ModuleField label="Valido desde" htmlFor="starts_at" error={errors.starts_at?.message}>
                                    <Input id="starts_at" type="date" {...register('starts_at')} />
                                </ModuleField>
                                <ModuleField label="Valido hasta" htmlFor="ends_at" error={errors.ends_at?.message}>
                                    <Input id="ends_at" type="date" {...register('ends_at')} />
                                </ModuleField>
                            </div>
                            <Controller
                                name="is_active"
                                control={control}
                                render={({ field }) => (
                                    <ModuleCheckboxField
                                        id="is_active"
                                        label="Cupon activo"
                                        description="El cupon continuara disponible para el motor comercial."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref={id ? `/coupons/${id}` : '/coupons'}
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
