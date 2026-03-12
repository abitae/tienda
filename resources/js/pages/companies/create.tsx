import { Head, router } from '@inertiajs/react';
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
import { createCompany, type CompanyFormData } from '@/services/company.service';
import { toastSuccess, toastError } from '@/lib/toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Empresas', href: '/companies' },
    { title: 'Crear', href: '/companies/create' },
];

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

const defaultValues: CompanyFormValues = {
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
};

export default function CompaniesCreate() {
    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<CompanyFormValues>({
        resolver: zodResolver(companySchema),
        defaultValues,
    });

    async function onSubmit(values: CompanyFormValues) {
        try {
            const payload: CompanyFormData = {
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
            const company = await createCompany(payload);
            toastSuccess('Empresa creada correctamente.');
            router.visit(`/companies/${company.id}`, { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al crear empresa');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva empresa" />
            <div className="p-4 max-w-2xl">
                <h1 className="text-xl font-semibold mb-4">Nueva empresa</h1>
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
                                    <Input
                                        id="legal_name"
                                        {...register('legal_name')}
                                        placeholder="Razón social"
                                    />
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
                                {isSubmitting ? 'Guardando...' : 'Crear empresa'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.visit('/companies', { preserveScroll: true })}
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
