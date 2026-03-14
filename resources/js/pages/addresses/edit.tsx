import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import AppLayout from '@/layouts/app-layout';
import { toastSuccess, toastError } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import { fetchAddress, updateAddress  } from '@/services/address.service';
import type {AddressFormData} from '@/services/address.service';
import { fetchCompanies } from '@/services/company.service';
import { fetchCustomers } from '@/services/customer.service';
import type { BreadcrumbItem } from '@/types';
import type { Customer, Company } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Direcciones', href: '/addresses' },
    { title: 'Editar', href: '#' },
];

const schema = z.object({
    company_id: z.number().min(0).optional(),
    customer_id: z.number().nullable().optional(),
    type: z.enum(['shipping', 'billing', 'personal']),
    recipient_name: z.string().min(1, 'Destinatario requerido').max(255),
    phone: z.string().min(1, 'Teléfono requerido').max(50),
    country: z.string().min(1, 'País requerido').max(100),
    state: z.string().max(100).optional().or(z.literal('')),
    city: z.string().min(1, 'Ciudad requerida').max(100),
    district: z.string().max(100).optional().or(z.literal('')),
    address_line_1: z.string().min(1, 'Dirección requerida').max(500),
    address_line_2: z.string().max(500).optional().or(z.literal('')),
    reference: z.string().max(255).optional().or(z.literal('')),
    postal_code: z.string().max(20).optional().or(z.literal('')),
    is_default: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function AddressesEdit() {
    const id = useRouteId(1);
    const { props } = usePage<{ auth?: { user?: { company_id?: number | null } } }>();
    const isSuperAdmin = props.auth?.user?.company_id == null;
    const [address, setAddress] = useState<Awaited<ReturnType<typeof fetchAddress>> | null>(null);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [companies, setCompanies] = useState<Company[]>([]);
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
            company_id: 0,
            customer_id: null,
            type: 'shipping',
            recipient_name: '',
            phone: '',
            country: 'Peru',
            state: '',
            city: '',
            district: '',
            address_line_1: '',
            address_line_2: '',
            reference: '',
            postal_code: '',
            is_default: false,
        },
    });

    useEffect(() => {
        if (!id) {
            return;
        }

        Promise.all([
            fetchAddress(id),
            fetchCustomers({ per_page: 500 }),
            isSuperAdmin ? fetchCompanies({ per_page: 500 }) : Promise.resolve({ data: [] as Company[] }),
        ])
            .then(([addr, custRes, compRes]) => {
                setAddress(addr);
                setCustomers(custRes.data ?? []);
                setCompanies(compRes?.data ?? []);
                const type = (addr.type === 'shipping' || addr.type === 'billing' || addr.type === 'personal') ? addr.type : 'shipping';
                reset({
                    company_id: addr.company_id ?? 0,
                    customer_id: addr.customer_id ?? null,
                    type,
                    recipient_name: addr.recipient_name,
                    phone: addr.phone,
                    country: addr.country,
                    state: addr.state ?? '',
                    city: addr.city,
                    district: addr.district ?? '',
                    address_line_1: addr.address_line_1,
                    address_line_2: addr.address_line_2 ?? '',
                    reference: addr.reference ?? '',
                    postal_code: addr.postal_code ?? '',
                    is_default: addr.is_default ?? false,
                });
            })
            .catch(() => toastError('Error al cargar dirección'))
            .finally(() => setLoading(false));
    }, [id, isSuperAdmin, reset]);

    async function onSubmit(values: FormValues) {
        if (!id) {
return;
}

        try {
            const payload: Partial<AddressFormData> = {
                type: values.type,
                recipient_name: values.recipient_name,
                phone: values.phone,
                country: values.country,
                state: values.state || undefined,
                city: values.city,
                district: values.district || undefined,
                address_line_1: values.address_line_1,
                address_line_2: values.address_line_2 || undefined,
                reference: values.reference || undefined,
                postal_code: values.postal_code || undefined,
                is_default: values.is_default ?? false,
                customer_id: values.customer_id ?? undefined,
            };

            if (isSuperAdmin && values.company_id) {
payload.company_id = values.company_id;
}

            await updateAddress(id, payload);
            toastSuccess('Dirección actualizada.');
            router.visit(`/addresses/${id}`, { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar');
        }
    }

    if (loading || !address) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar dirección" />
                <div className="p-4 max-w-xl">
                    <Skeleton className="h-96 w-full" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={[...breadcrumbs.slice(0, -1), { title: `Editar #${id}`, href: '#' }]}>
            <Head title={`Editar dirección #${id}`} />
            <div className="p-4 max-w-xl">
                <h1 className="text-xl font-semibold mb-4">Editar dirección</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos de la dirección</CardTitle>
                            <CardDescription>ID: {address.id}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isSuperAdmin && (
                                <div className="space-y-2">
                                    <Label>Empresa *</Label>
                                    <Controller
                                        name="company_id"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value ? String(field.value) : ''}
                                                onValueChange={(v) => field.onChange(v ? Number(v) : 0)}
                                            >
                                                <SelectTrigger><SelectValue placeholder="Seleccione empresa" /></SelectTrigger>
                                                <SelectContent>
                                                    {companies.map((c) => (
                                                        <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label>Cliente</Label>
                                <Controller
                                    name="customer_id"
                                    control={control}
                                    render={({ field }) => (
                                        <Select
                                            value={field.value != null ? String(field.value) : 'none'}
                                            onValueChange={(v) => field.onChange(v === 'none' ? null : Number(v))}
                                        >
                                            <SelectTrigger><SelectValue placeholder="Seleccione cliente" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">Sin cliente</SelectItem>
                                                {customers.map((c) => (
                                                    <SelectItem key={c.id} value={String(c.id)}>{c.first_name} {c.last_name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Tipo *</Label>
                                <Controller
                                    name="type"
                                    control={control}
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="shipping">Envío</SelectItem>
                                                <SelectItem value="billing">Facturación</SelectItem>
                                                <SelectItem value="personal">Personal</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="recipient_name">Destinatario *</Label>
                                    <Input id="recipient_name" {...register('recipient_name')} />
                                    {errors.recipient_name && <p className="text-sm text-destructive">{errors.recipient_name.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Teléfono *</Label>
                                    <Input id="phone" {...register('phone')} />
                                    {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="address_line_1">Dirección línea 1 *</Label>
                                <Input id="address_line_1" {...register('address_line_1')} />
                                {errors.address_line_1 && <p className="text-sm text-destructive">{errors.address_line_1.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="address_line_2">Dirección línea 2</Label>
                                <Input id="address_line_2" {...register('address_line_2')} />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="district">Distrito</Label>
                                    <Input id="district" {...register('district')} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="city">Ciudad *</Label>
                                    <Input id="city" {...register('city')} />
                                    {errors.city && <p className="text-sm text-destructive">{errors.city.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="state">Estado/Región</Label>
                                    <Input id="state" {...register('state')} />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="country">País *</Label>
                                    <Input id="country" {...register('country')} />
                                    {errors.country && <p className="text-sm text-destructive">{errors.country.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="postal_code">Código postal</Label>
                                    <Input id="postal_code" {...register('postal_code')} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="reference">Referencia</Label>
                                <Input id="reference" {...register('reference')} />
                            </div>
                            <Controller
                                name="is_default"
                                control={control}
                                render={({ field }) => (
                                    <div className="flex items-center gap-2">
                                        <Checkbox id="is_default" checked={field.value} onCheckedChange={field.onChange} />
                                        <Label htmlFor="is_default">Por defecto</Label>
                                    </div>
                                )}
                            />
                            <div className="flex gap-2 pt-2">
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Guardando…' : 'Guardar'}
                                </Button>
                                <Button type="button" variant="outline" onClick={() => router.visit(`/addresses/${id}`)}>
                                    Ver detalle
                                </Button>
                                <Button type="button" variant="outline" onClick={() => router.visit('/addresses')}>
                                    Volver
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
