import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type ForgotPasswordPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
};

export default function StorefrontForgotPasswordPage({ store, branches }: ForgotPasswordPageProps) {
    const Shell = useStorefrontShell();
    const form = useForm({
        email: '',
    });

    return (
        <Shell title="Recuperar acceso" store={store} branches={branches}>
            <Head title="Recuperar acceso" />
            <div className="mx-auto max-w-2xl rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-[0_30px_100px_-48px_rgba(15,23,42,0.32)]">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Acceso cliente</p>
                <h1 className="mt-3 text-4xl font-semibold text-slate-950">Restablece tu contrasena</h1>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                    Ingresa el correo de tu cuenta y te enviaremos un enlace para volver a entrar.
                </p>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post('/tienda/olvide-contrasena');
                    }}
                    className="mt-8 space-y-5"
                >
                    <div className="space-y-2">
                        <Label htmlFor="email">Correo</Label>
                        <Input id="email" type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                        {form.errors.email ? <p className="text-sm text-rose-600">{form.errors.email}</p> : null}
                    </div>
                    <Button type="submit" disabled={form.processing} className="h-12 w-full rounded-full bg-[var(--storefront-accent)] text-white hover:opacity-90">
                        {form.processing ? 'Enviando...' : 'Enviar enlace'}
                    </Button>
                </form>

                <div className="mt-6 flex justify-between text-sm">
                    <Link href="/tienda/login" className="font-medium text-[var(--storefront-accent)]">Volver al ingreso</Link>
                    <Link href="/tienda/registro" className="font-medium text-slate-700">Crear cuenta</Link>
                </div>
            </div>
        </Shell>
    );
}
