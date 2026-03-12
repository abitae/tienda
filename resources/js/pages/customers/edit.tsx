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
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchCustomer, updateCustomer, type CustomerFormData } from '@/services/customer.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastSuccess, toastError } from '@/lib/toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Clientes', href: '/customers' },
    { title: 'Editar', href: '#' },
];

const docTypes = ['dni', 'ruc', 'ce', 'passport'] as const;
const schema = z.object({
    first_name: z.string().min(1, 'Nombre requerido').max(255),
    last_name: z.string().min(1, 'Apellido requerido').max(255),
    document_type: z.enum(docTypes),
    document_number: z.string().min(1, 'Documento requerido').max(50),
    email: z.string().email('Email inválido').optional().or(z.literal('')),
    phone: z.string().max(50).optional().or(z.literal('')),
    notes: z.string().optional().or(z.literal('')),
    is_active: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function CustomersEdit() {
    const id = useRouteId(1);
    const [customer, setCustomer] = useState<Awaited<ReturnType<typeof fetchCustomer>> | null>(null);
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
            first_name: '',
            last_name: '',
            document_type: 'dni',
            document_number: '',
            email: '',
            phone: '',
            notes: '',
            is_active: true,
        },
    });

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchCustomer(id)
            .then((c) => {
                setCustomer(c);
                reset({
                    first_name: c.first_name,
                    last_name: c.last_name,
                    document_type: c.document_type as FormValues['document_type'],
                    document_number: c.document_number,
                    email: c.email ?? '',
                    phone: c.phone ?? '',
                    notes: c.notes ?? '',
                    is_active: c.is_active ?? true,
                });
            })
            .catch(() => toastError('Error al cargar cliente'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: FormValues) {
        if (!id) return;
        try {
            const payload: Partial<CustomerFormData> = {
                first_name: values.first_name,
                last_name: values.last_name,
                document_type: values.document_type,
                document_number: values.document_number,
                email: values.email || undefined,
                phone: values.phone || undefined,
                notes: values.notes || undefined,
                is_active: values.is_active ?? true,
            };
            const updated = await updateCustomer(id, payload);
            toastSuccess('Cliente actualizado.');
            router.visit(`/customers/${updated.id}`, { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar cliente');
        }
    }

    if (loading || !customer) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar cliente" />
                <div className="p-4 max-w-xl">
                    <Skeleton className="h-8 w-48 mb-4" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Editar: ${customer.first_name} ${customer.last_name}`} />
            <div className="p-4 max-w-xl">
                <h1 className="text-xl font-semibold mb-4">Editar cliente</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos del cliente</CardTitle>
                            <CardDescription>Nombre, documento y contacto.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="first_name">Nombre *</Label>
                                    <Input id="first_name" {...register('first_name')} placeholder="Juan" />
                                    {errors.first_name && <p className="text-sm text-destructive">{errors.first_name.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="last_name">Apellido *</Label>
                                    <Input id="last_name" {...register('last_name')} placeholder="Pérez" />
                                    {errors.last_name && <p className="text-sm text-destructive">{errors.last_name.message}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Tipo documento *</Label>
                                    <Controller
                                        name="document_type"
                                        control={control}
                                        render={({ field }) => (
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="dni">DNI</SelectItem>
                                                    <SelectItem value="ruc">RUC</SelectItem>
                                                    <SelectItem value="ce">CE</SelectItem>
                                                    <SelectItem value="passport">Pasaporte</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="document_number">Nº documento *</Label>
                                    <Input id="document_number" {...register('document_number')} placeholder="12345678" />
                                    {errors.document_number && <p className="text-sm text-destructive">{errors.document_number.message}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" {...register('email')} placeholder="cliente@ejemplo.com" />
                                    {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Teléfono</Label>
                                    <Input id="phone" {...register('phone')} placeholder="+51 999 888 777" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="notes">Notas</Label>
                                <Textarea id="notes" {...register('notes')} rows={2} className="resize-none" />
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
                                <Button type="button" variant="outline" onClick={() => router.visit(`/customers/${id}`)}>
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
