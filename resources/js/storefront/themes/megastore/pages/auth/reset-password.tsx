import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type ResetPasswordPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    token: string;
    email: string;
};

export default function StorefrontResetPasswordPage({ store, branches, token, email }: ResetPasswordPageProps) {
    const Shell = useStorefrontShell();
    const form = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    return (
        <Shell title="Nueva contrasena" store={store} branches={branches}>
            <Head title="Nueva contrasena" />
            <div className="mx-auto max-w-2xl rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-[0_30px_100px_-48px_rgba(15,23,42,0.32)]">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Cliente</p>
                <h1 className="mt-3 text-4xl font-semibold text-slate-950">Define tu nueva contrasena</h1>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post('/tienda/restablecer-contrasena');
                    }}
                    className="mt-8 space-y-5"
                >
                    <div className="space-y-2">
                        <Label htmlFor="email">Correo</Label>
                        <Input id="email" type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Nueva contrasena</Label>
                        <Input id="password" type="password" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} />
                        {form.errors.password ? <p className="text-sm text-rose-600">{form.errors.password}</p> : null}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password_confirmation">Confirmar contrasena</Label>
                        <Input id="password_confirmation" type="password" value={form.data.password_confirmation} onChange={(event) => form.setData('password_confirmation', event.target.value)} />
                    </div>
                    <Button type="submit" disabled={form.processing} className="h-12 w-full rounded-full bg-[var(--storefront-accent)] text-white hover:opacity-90">
                        {form.processing ? 'Guardando...' : 'Actualizar contrasena'}
                    </Button>
                </form>
            </div>
        </Shell>
    );
}
