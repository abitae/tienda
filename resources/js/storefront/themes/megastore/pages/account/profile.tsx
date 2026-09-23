import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccountNav } from '@/storefront/components/account-nav';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type ProfilePageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    profile: {
        first_name: string;
        last_name?: string | null;
        business_name?: string | null;
        email?: string | null;
        phone?: string | null;
        document_type?: string | null;
        document_number?: string | null;
    };
};

export default function StorefrontAccountProfilePage({ store, branches, profile }: ProfilePageProps) {
    const Shell = useStorefrontShell();
    const form = useForm({
        first_name: profile.first_name ?? '',
        last_name: profile.last_name ?? '',
        business_name: profile.business_name ?? '',
        email: profile.email ?? '',
        phone: profile.phone ?? '',
        document_type: profile.document_type ?? 'dni',
        document_number: profile.document_number ?? '',
    });

    return (
        <Shell title="Perfil" store={store} branches={branches}>
            <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
                <AccountNav />
                <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                    <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Mi cuenta</p>
                    <h1 className="mt-2 text-4xl font-semibold text-slate-950">Perfil del cliente</h1>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.patch('/tienda/mi-cuenta/perfil');
                        }}
                        className="mt-8 space-y-5"
                    >
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="first_name">Nombre</Label>
                                <Input id="first_name" value={form.data.first_name} onChange={(event) => form.setData('first_name', event.target.value)} />
                                {form.errors.first_name ? <p className="text-sm text-rose-600">{form.errors.first_name}</p> : null}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="last_name">Apellido</Label>
                                <Input id="last_name" value={form.data.last_name} onChange={(event) => form.setData('last_name', event.target.value)} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="business_name">Razon social</Label>
                            <Input id="business_name" value={form.data.business_name} onChange={(event) => form.setData('business_name', event.target.value)} />
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="email">Correo</Label>
                                <Input id="email" type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                                {form.errors.email ? <p className="text-sm text-rose-600">{form.errors.email}</p> : null}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Telefono</Label>
                                <Input id="phone" value={form.data.phone} onChange={(event) => form.setData('phone', event.target.value)} />
                            </div>
                        </div>
                        <div className="grid gap-5 md:grid-cols-[160px_1fr]">
                            <div className="space-y-2">
                                <Label htmlFor="document_type">Documento</Label>
                                <select id="document_type" value={form.data.document_type} onChange={(event) => form.setData('document_type', event.target.value)} className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm">
                                    <option value="dni">DNI</option>
                                    <option value="ruc">RUC</option>
                                    <option value="ce">CE</option>
                                    <option value="passport">Pasaporte</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="document_number">Numero</Label>
                                <Input id="document_number" value={form.data.document_number} onChange={(event) => form.setData('document_number', event.target.value)} />
                            </div>
                        </div>
                        <Button type="submit" disabled={form.processing} className="h-12 rounded-full bg-[var(--storefront-accent)] text-white hover:opacity-90">
                            {form.processing ? 'Guardando...' : 'Guardar cambios'}
                        </Button>
                    </form>
                </section>
            </div>
        </Shell>
    );
}
