import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type LoginPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    socialProviders: string[];
};

export default function StorefrontLoginPage({ store, branches, socialProviders }: LoginPageProps) {
    const Shell = useStorefrontShell();
    const form = useForm({
        email: '',
        password: '',
        remember: true,
    });

    return (
        <Shell title="Ingresar" store={store} branches={branches}>
            <Head title="Ingresar" />
            <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
                <section className="rounded-[2.5rem] border border-slate-200 bg-slate-950 p-8 text-white">
                    <p className="text-xs uppercase tracking-[0.28em] text-white/55">Cliente</p>
                    <h1 className="mt-4 text-4xl font-semibold">Ingresa a tu cuenta</h1>
                    <p className="mt-4 text-sm leading-7 text-white/74">
                        Revisa tus pedidos, actualiza direcciones y finaliza compras con tus datos guardados.
                    </p>
                    <div className="mt-8 space-y-3 text-sm text-white/70">
                        <p>Portal privado separado del backend administrativo.</p>
                        <p>Checkout como invitado sigue disponible si no deseas crear cuenta.</p>
                    </div>
                </section>

                <section className="rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-[0_30px_100px_-48px_rgba(15,23,42,0.32)]">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post('/tienda/login');
                        }}
                        className="space-y-5"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="email">Correo</Label>
                            <Input id="email" type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                            {form.errors.email ? <p className="text-sm text-rose-600">{form.errors.email}</p> : null}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Contrasena</Label>
                            <Input id="password" type="password" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} />
                            {form.errors.password ? <p className="text-sm text-rose-600">{form.errors.password}</p> : null}
                        </div>
                        <label className="flex items-center gap-3 text-sm text-slate-600">
                            <input type="checkbox" checked={form.data.remember} onChange={(event) => form.setData('remember', event.target.checked)} />
                            Mantener sesion iniciada
                        </label>
                        <Button type="submit" disabled={form.processing} className="h-12 w-full rounded-full bg-[var(--storefront-accent)] text-white hover:opacity-90">
                            {form.processing ? 'Ingresando...' : 'Ingresar'}
                        </Button>
                    </form>

                    {socialProviders.length > 0 ? (
                        <div className="mt-8 space-y-3">
                            <p className="text-center text-sm text-slate-500">o continua con</p>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {socialProviders.includes('google') ? (
                                    <Button asChild type="button" variant="outline" className="rounded-full">
                                        <a href="/tienda/auth/google/redirect">Continuar con Google</a>
                                    </Button>
                                ) : null}
                                {socialProviders.includes('facebook') ? (
                                    <Button asChild type="button" variant="outline" className="rounded-full">
                                        <a href="/tienda/auth/facebook/redirect">Continuar con Facebook</a>
                                    </Button>
                                ) : null}
                            </div>
                        </div>
                    ) : null}

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-sm">
                        <Link href="/tienda/olvide-contrasena" className="font-medium text-[var(--storefront-accent)]">
                            Olvide mi contrasena
                        </Link>
                        <Link href="/tienda/registro" className="font-medium text-slate-700">
                            Crear cuenta
                        </Link>
                    </div>
                </section>
            </div>
        </Shell>
    );
}
