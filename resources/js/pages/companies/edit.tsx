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
import { fetchCompany, updateCompany, type CompanyFormData } from '@/services/company.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastSuccess, toastError } from '@/lib/toast';
import { Skeleton } from '@/components/ui/skeleton';

const companySchema = z.object({
    name: z.string().min(1, 'Nombre requerido').max(255),
    legal_name: z.string().max(255).optional().or(z.literal('')),
    tax_id: z.string().max(50).optional().or(z.literal('')),
    email: z.string().email('Email inválido').optional().or(z.literal('')),
    phone: z.string().max(50).optional().or(z.literal('')),
    website: z.string().max(255).optional().or(z.literal('')),
    currency: z.string().length(3).optional().or(z.literal('')),
    timezone: z.string().max(50).optional().or(z.literal('')),
    country: z.string().max(100).optional().or(z.literal('')),
    city: z.string().max(100).optional().or(z.literal('')),
    address: z.string().optional().or(z.literal('')),
    is_active: z.boolean().optional(),
});

type CompanyFormValues = z.infer<typeof companySchema>;

export default function CompaniesEdit() {
    const id = useRouteId();
    const [loading, setLoading] = useState(true);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<CompanyFormValues>({
        resolver: zodResolver(companySchema),
        defaultValues: {
            name: '',
            legal_name: '',
            tax_id: '',
            email: '',
            phone: '',
            website: '',
            currency: 'PEN',
            timezone: 'America/Lima',
            country: '',
            city: '',
            address: '',
            is_active: true,
        },
    });

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchCompany(id)
            .then((company) => {
                reset({
                    name: company.name,
                    legal_name: company.legal_name ?? '',
                    tax_id: company.tax_id ?? '',
                    email: company.email ?? '',
                    phone: company.phone ?? '',
                    website: (company as { website?: string }).website ?? '',
                    currency: company.currency ?? 'PEN',
                    timezone: company.timezone ?? 'America/Lima',
                    country: company.country ?? '',
                    city: company.city ?? '',
                    address: company.address ?? '',
                    is_active: company.is_active ?? true,
                });
            })
            .catch(() => toastError('No se pudo cargar la empresa'))
            .finally(() => setLoading(false));
    }, [id, reset]);

    async function onSubmit(values: CompanyFormValues) {
        if (!id) return;
        try {
            const payload: Partial<CompanyFormData> = {
                name: values.name,
                legal_name: values.legal_name || undefined,
                tax_id: values.tax_id || undefined,
                email: values.email || undefined,
                phone: values.phone || undefined,
                website: values.website || undefined,
                currency: values.currency || undefined,
                timezone: values.timezone || undefined,
                country: values.country || undefined,
                city: values.city || undefined,
                address: values.address || undefined,
                is_active: values.is_active ?? true,
            };
            await updateCompany(id, payload);
            toastSuccess('Empresa actualizada correctamente.');
            router.visit(`/companies/${id}`, { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al actualizar empresa');
        }
    }

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Empresas', href: '/companies' },
        { title: 'Editar', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Editar empresa" />
                <div className="p-4 max-w-2xl space-y-4">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar empresa" />
            <div className="p-4 max-w-2xl">
                <h1 className="text-xl font-semibold mb-4">Editar empresa</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos generales</CardTitle>
                            <CardDescription>Información básica de la empresa.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nombre *</Label>
                                    <Input
                                        id="name"
                                        {...register('name')}
                                        placeholder="Ej. Mi Tienda"
                                        aria-invalid={!!errors.name}
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-destructive">{errors.name.message}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="legal_name">Razón social</Label>
                                    <Input id="legal_name" {...register('legal_name')} placeholder="Razón social" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="tax_id">RUC / NIF</Label>
                                    <Input id="tax_id" {...register('tax_id')} placeholder="20100000000" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        {...register('email')}
                                        placeholder="contacto@empresa.com"
                                        aria-invalid={!!errors.email}
                                    />
                                    {errors.email && (
                                        <p className="text-sm text-destructive">{errors.email.message}</p>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Teléfono</Label>
                                    <Input id="phone" {...register('phone')} placeholder="+51 999 999 999" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="website">Sitio web</Label>
                                    <Input id="website" {...register('website')} placeholder="https://..." />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="currency">Moneda</Label>
                                    <Input id="currency" {...register('currency')} placeholder="PEN" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="timezone">Zona horaria</Label>
                                    <Input id="timezone" {...register('timezone')} placeholder="America/Lima" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="country">País</Label>
                                <Input id="country" {...register('country')} placeholder="Perú" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="city">Ciudad</Label>
                                    <Input id="city" {...register('city')} placeholder="Lima" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address">Dirección</Label>
                                    <Input id="address" {...register('address')} placeholder="Av. Principal 123" />
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Controller
                                    name="is_active"
                                    control={control}
                                    render={({ field }) => (
                                        <Checkbox
                                            id="is_active"
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                                <Label htmlFor="is_active" className="font-normal cursor-pointer">
                                    Empresa activa
                                </Label>
                            </div>
                        </CardContent>
                        <CardContent className="pt-0 flex gap-2">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.visit(`/companies/${id}`, { preserveScroll: true })}
                            >
                                Cancelar
                            </Button>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
