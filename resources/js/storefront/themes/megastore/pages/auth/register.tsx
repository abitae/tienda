import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type RegisterPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    socialProviders: string[];
};

export default function StorefrontRegisterPage({ store, branches, socialProviders }: RegisterPageProps) {
    const Shell = useStorefrontShell();
    const form = useForm({
        first_name: '',
        last_name: '',
        business_name: '',
        email: '',
        phone: '',
        document_type: 'dni',
        document_number: '',
        password: '',
        password_confirmation: '',
    });

    return (
        <Shell title="Registro" store={store} branches={branches}>
            <Head title="Registro" />
            <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
                <section className="rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-[0_30px_100px_-48px_rgba(15,23,42,0.32)]">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post('/tienda/registro');
                        }}
                        className="space-y-4"
                    >
                        <div className="grid gap-4 md:grid-cols-2">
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
                        <div className="grid gap-4 md:grid-cols-2">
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
                        <div className="grid gap-4 md:grid-cols-[140px_1fr]">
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
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="password">Contrasena</Label>
                                <Input id="password" type="password" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} />
                                {form.errors.password ? <p className="text-sm text-rose-600">{form.errors.password}</p> : null}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password_confirmation">Confirmacion</Label>
                                <Input id="password_confirmation" type="password" value={form.data.password_confirmation} onChange={(event) => form.setData('password_confirmation', event.target.value)} />
                            </div>
                        </div>
                        <Button type="submit" disabled={form.processing} className="h-12 w-full rounded-full bg-[var(--storefront-accent)] text-white hover:opacity-90">
                            {form.processing ? 'Creando cuenta...' : 'Crear cuenta'}
                        </Button>
                    </form>

                    {socialProviders.length > 0 ? (
                        <div className="mt-8 space-y-3">
                            <p className="text-center text-sm text-slate-500">o registra tu cuenta con</p>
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
                </section>

                <section className="rounded-[2.5rem] border border-slate-200 bg-slate-950 p-8 text-white">
                    <p className="text-xs uppercase tracking-[0.28em] text-white/55">Cuenta cliente</p>
                    <h1 className="mt-4 text-4xl font-semibold">Crea tu espacio privado</h1>
                    <p className="mt-4 text-sm leading-7 text-white/74">
                        Guarda tus direcciones, consulta pedidos y acelera el checkout en futuras compras.
                    </p>
                    <div className="mt-8 space-y-3 text-sm text-white/70">
                        <p>La cuenta es exclusiva del storefront y no otorga acceso al backend.</p>
                        <p>Puedes seguir comprando como invitado cuando lo prefieras.</p>
                    </div>
                    <Link href="/tienda/login" className="mt-8 inline-flex text-sm font-semibold text-white underline">
                        Ya tengo una cuenta
                    </Link>
                </section>
            </div>
        </Shell>
    );
}
