import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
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
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { fetchCompanies } from '@/services/company.service';
import { createCoupon } from '@/services/coupon.service';
import type { CouponFormData } from '@/services/coupon.service';
import type { BreadcrumbItem } from '@/types';
import type { Company } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Cupones', href: '/coupons' },
    { title: 'Crear', href: '/coupons/create' },
];

const schema = z
    .object({
        company_id: z.number().min(0).optional(),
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

export default function CouponsCreate() {
    const { props } = usePage<{ auth?: { user?: { company_id?: number | null } } }>();
    const authUser = props.auth?.user;
    const isSuperAdmin = authUser?.company_id == null;
    const [companies, setCompanies] = useState<Company[]>([]);

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<FormValues, unknown, FormSubmitValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            company_id: authUser?.company_id ?? 0,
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
        if (isSuperAdmin) {
            fetchCompanies({ per_page: 500 })
                .then((response) => setCompanies(response.data ?? []))
                .catch(() => toastError('Error al cargar empresas'));

            return;
        }

        if (authUser?.company_id) {
            setValue('company_id', authUser.company_id);
        }
    }, [authUser?.company_id, isSuperAdmin, setValue]);

    async function onSubmit(values: FormSubmitValues) {
        try {
            const payload: CouponFormData = {
                company_id: isSuperAdmin && values.company_id ? values.company_id : undefined,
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
            const coupon = await createCoupon(payload);
            toastSuccess('Cupon creado correctamente.');
            router.visit(`/coupons/${coupon.id}`, { preserveScroll: true });
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'Error al crear cupon');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nuevo cupon" />
            <div className="space-y-6 p-4">
                <ModulePageIntro
                    eyebrow="Comercial"
                    title="Nuevo cupon"
                    description="Los cupones ahora comparten un formulario mas completo, con reglas de vigencia y limites coherentes."
                />
                <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
                    <ModuleForm
                        title="Ficha de cupon"
                        description="Configura descuento, restricciones, periodo de vigencia y estado operativo."
                    >
                        <ModuleFormSection title="Descuento" description="Define la regla comercial principal.">
                            <div className="grid gap-4 md:grid-cols-2">
                                {isSuperAdmin ? (
                                    <ModuleField label="Empresa" required error={errors.company_id?.message}>
                                        <Controller
                                            name="company_id"
                                            control={control}
                                            render={({ field }) => (
                                                <Select
                                                    value={field.value ? String(field.value) : ''}
                                                    onValueChange={(value) => field.onChange(value ? Number(value) : 0)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccione empresa" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {companies.map((company) => (
                                                            <SelectItem key={company.id} value={String(company.id)}>
                                                                {company.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        />
                                    </ModuleField>
                                ) : null}
                                <ModuleField label="Codigo" htmlFor="code" required error={errors.code?.message}>
                                    <Input id="code" {...register('code')} placeholder="VERANO20" />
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

                        <ModuleFormSection title="Restricciones" description="Limites comerciales para controlar uso y rentabilidad.">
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

                        <ModuleFormSection title="Vigencia" description="Fechas consistentes con validacion cruzada.">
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
                                        description="El cupon quedara disponible para validaciones comerciales."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </ModuleFormSection>

                        <ModuleFormActions
                            cancelHref="/coupons"
                            submitLabel="Crear cupon"
                            submittingLabel="Guardando cupon..."
                            isSubmitting={isSubmitting}
                        />
                    </ModuleForm>
                </form>
            </div>
        </AppLayout>
    );
}
