import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchCoupon, updateCoupon, type CouponFormData } from '@/services/coupon.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastSuccess, toastError } from '@/lib/toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Cupones', href: '/coupons' },
    { title: 'Editar', href: '#' },
];

const schema = z.object({
    code: z.string().min(1, 'Código requerido').max(50),
    type: z.enum(['fixed', 'percentage']),
    value: z.coerce.number().min(0, 'Valor debe ser mayor o igual a 0'),
    min_order_amount: z.coerce.number().min(0).optional().nullable().or(z.literal(NaN)),
    max_discount_amount: z.coerce.number().min(0).optional().nullable().or(z.literal(NaN)),
    usage_limit: z.coerce.number().int().min(1).optional().nullable().or(z.literal(NaN)),
    starts_at: z.string().optional().or(z.literal('')),
    ends_at: z.string().optional().or(z.literal('')),
    is_active: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

function toNum(v: number | null | undefined | typeof NaN): number | null {
    if (v == null || (typeof v === 'number' && Number.isNaN(v))) return null;
    return v;
}

function toDateInput(v: string | null | undefined): string {
    if (!v) return '';
    const d = new Date(v);
    return d.toISOString().slice(0, 10);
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
    } = useForm<FormValues>({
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

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchCoupon(id)
            .then((c) => {
                setCoupon(c);
                reset({
                    code: c.code,
                    type: c.type as 'fixed' | 'percentage',
                    value: Number(c.value),
                    min_order_amount: c.min_order_amount != null ? Number(c.min_order_amount) : null,
                    max_discount_amount: c.max_discount_amount != null ? Number(c.max_discount_amount) : null,
                    usage_limit: c.usage_limit ?? null,
                    starts_at: toDateInput(c.starts_at),
                    ends_at: toDateInput(c.ends_at),
                    is_active: c.is_active ?? true,
                });
            })
            .catch(() => toastError('Error al cargar cupón'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: FormValues) {
        if (!id) return;
        try {
            const payload: Partial<CouponFormData> = {
                code: values.code.trim(),
                type: values.type,
                value: values.value,
                min_order_amount: toNum(values.min_order_amount),
                max_discount_amount: toNum(values.max_discount_amount),
                usage_limit: toNum(values.usage_limit),
                starts_at: values.starts_at || undefined,
                ends_at: values.ends_at || undefined,
                is_active: values.is_active ?? true,
            };
            const updated = await updateCoupon(id, payload);
            toastSuccess('Cupón actualizado.');
            router.visit(`/coupons/${updated.id}`, { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar cupón');
        }
    }

    if (loading || !coupon) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar cupón" />
                <div className="p-4 max-w-xl">
                    <Skeleton className="h-8 w-48 mb-4" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Editar: ${coupon.code}`} />
            <div className="p-4 max-w-xl">
                <h1 className="text-xl font-semibold mb-4">Editar cupón</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos del cupón</CardTitle>
                            <CardDescription>Código, tipo de descuento y vigencia.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="code">Código *</Label>
                                <Input id="code" {...register('code')} placeholder="Ej. VERANO20" />
                                {errors.code && <p className="text-sm text-destructive">{errors.code.message}</p>}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Tipo *</Label>
                                    <Controller
                                        name="type"
                                        control={control}
                                        render={({ field }) => (
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="percentage">Porcentaje</SelectItem>
                                                    <SelectItem value="fixed">Monto fijo</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="value">Valor *</Label>
                                    <Input id="value" type="number" step="0.01" min={0} {...register('value')} />
                                    {errors.value && <p className="text-sm text-destructive">{errors.value.message}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="min_order_amount">Mín. compra</Label>
                                    <Input id="min_order_amount" type="number" step="0.01" min={0} {...register('min_order_amount')} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="max_discount_amount">Máx. descuento</Label>
                                    <Input id="max_discount_amount" type="number" step="0.01" min={0} {...register('max_discount_amount')} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="usage_limit">Límite de usos</Label>
                                <Input id="usage_limit" type="number" min={1} {...register('usage_limit')} placeholder="Sin límite" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="starts_at">Válido desde</Label>
                                    <Input id="starts_at" type="date" {...register('starts_at')} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="ends_at">Válido hasta</Label>
                                    <Input id="ends_at" type="date" {...register('ends_at')} />
                                </div>
                            </div>
                            <Controller
                                name="is_active"
                                control={control}
                                render={({ field }) => (
                                    <div className="flex items-center gap-2">
                                        <Checkbox id="is_active" checked={field.value} onCheckedChange={field.onChange} />
                                        <Label htmlFor="is_active">Activo</Label>
                                    </div>
                                )}
                            />
                            <div className="flex gap-2 pt-2">
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Guardando…' : 'Guardar cambios'}
                                </Button>
                                <Button type="button" variant="outline" onClick={() => router.visit(`/coupons/${id}`)}>
                                    Cancelar
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
