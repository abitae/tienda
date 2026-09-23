import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccountNav } from '@/storefront/components/account-nav';
import { useStorefrontShell } from '@/storefront/theme-shell';
import type { StorefrontBranchOption, StorefrontStoreInfo } from '@/storefront/types';

type AddressItem = {
    id: number;
    type: string;
    recipient_name: string;
    phone?: string | null;
    country?: string | null;
    state?: string | null;
    city?: string | null;
    district?: string | null;
    address_line_1: string;
    address_line_2?: string | null;
    reference?: string | null;
    postal_code?: string | null;
    is_default: boolean;
};

type AddressesPageProps = {
    store: StorefrontStoreInfo;
    branches: StorefrontBranchOption[];
    addresses: AddressItem[];
};

const emptyAddress = {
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
};

export default function StorefrontAccountAddressesPage({ store, branches, addresses }: AddressesPageProps) {
    const Shell = useStorefrontShell();
    const [editingId, setEditingId] = useState<number | null>(null);
    const form = useForm(emptyAddress);

    function startEdit(address: AddressItem) {
        setEditingId(address.id);
        form.setData({
            type: address.type,
            recipient_name: address.recipient_name,
            phone: address.phone ?? '',
            country: address.country ?? 'Peru',
            state: address.state ?? '',
            city: address.city ?? '',
            district: address.district ?? '',
            address_line_1: address.address_line_1,
            address_line_2: address.address_line_2 ?? '',
            reference: address.reference ?? '',
            postal_code: address.postal_code ?? '',
            is_default: address.is_default,
        });
    }

    function resetForm() {
        setEditingId(null);
        form.setData(emptyAddress);
        form.clearErrors();
    }

    return (
        <Shell title="Direcciones" store={store} branches={branches}>
            <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
                <AccountNav />
                <section className="space-y-6">
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Mis direcciones</p>
                                <h1 className="mt-2 text-4xl font-semibold text-slate-950">{editingId ? 'Editar direccion' : 'Nueva direccion'}</h1>
                            </div>
                            {editingId ? (
                                <Button type="button" variant="outline" className="rounded-full" onClick={resetForm}>
                                    Cancelar edicion
                                </Button>
                            ) : null}
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();

                                if (editingId) {
                                    form.patch(`/tienda/mi-cuenta/direcciones/${editingId}`, {
                                        onSuccess: () => resetForm(),
                                    });

                                    return;
                                }

                                form.post('/tienda/mi-cuenta/direcciones', {
                                    onSuccess: () => resetForm(),
                                });
                            }}
                            className="mt-8 grid gap-4 md:grid-cols-2"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="type">Tipo</Label>
                                <select id="type" value={form.data.type} onChange={(event) => form.setData('type', event.target.value)} className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm">
                                    <option value="shipping">Envio</option>
                                    <option value="billing">Facturacion</option>
                                    <option value="personal">Personal</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="recipient_name">Destinatario</Label>
                                <Input id="recipient_name" value={form.data.recipient_name} onChange={(event) => form.setData('recipient_name', event.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Telefono</Label>
                                <Input id="phone" value={form.data.phone} onChange={(event) => form.setData('phone', event.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="country">Pais</Label>
                                <Input id="country" value={form.data.country} onChange={(event) => form.setData('country', event.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="state">Provincia / estado</Label>
                                <Input id="state" value={form.data.state} onChange={(event) => form.setData('state', event.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="city">Ciudad</Label>
                                <Input id="city" value={form.data.city} onChange={(event) => form.setData('city', event.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="district">Distrito</Label>
                                <Input id="district" value={form.data.district} onChange={(event) => form.setData('district', event.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="postal_code">Codigo postal</Label>
                                <Input id="postal_code" value={form.data.postal_code} onChange={(event) => form.setData('postal_code', event.target.value)} />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="address_line_1">Direccion principal</Label>
                                <Input id="address_line_1" value={form.data.address_line_1} onChange={(event) => form.setData('address_line_1', event.target.value)} />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="address_line_2">Direccion complementaria</Label>
                                <Input id="address_line_2" value={form.data.address_line_2} onChange={(event) => form.setData('address_line_2', event.target.value)} />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="reference">Referencia</Label>
                                <Input id="reference" value={form.data.reference} onChange={(event) => form.setData('reference', event.target.value)} />
                            </div>
                            <label className="flex items-center gap-3 text-sm text-slate-600 md:col-span-2">
                                <input type="checkbox" checked={form.data.is_default} onChange={(event) => form.setData('is_default', event.target.checked)} />
                                Marcar como direccion predeterminada
                            </label>
                            <Button type="submit" disabled={form.processing} className="h-12 rounded-full bg-[var(--storefront-accent)] text-white hover:opacity-90 md:col-span-2">
                                {form.processing ? 'Guardando...' : editingId ? 'Actualizar direccion' : 'Guardar direccion'}
                            </Button>
                        </form>
                    </div>

                    <div className="space-y-4">
                        {addresses.map((address) => (
                            <article key={address.id} className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)]">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <p className="text-lg font-semibold text-slate-950">{address.recipient_name}</p>
                                            {address.is_default ? <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Predeterminada</span> : null}
                                        </div>
                                        <p className="mt-2 text-sm text-slate-600">
                                            {[address.address_line_1, address.address_line_2, address.district, address.city, address.state, address.country]
                                                .filter(Boolean)
                                                .join(', ')}
                                        </p>
                                        {address.reference ? <p className="mt-1 text-sm text-slate-500">Referencia: {address.reference}</p> : null}
                                    </div>
                                    <div className="flex gap-3">
                                        <Button type="button" variant="outline" className="rounded-full" onClick={() => startEdit(address)}>
                                            Editar
                                        </Button>
                                        <Button type="button" variant="outline" className="rounded-full text-rose-600" onClick={() => form.delete(`/tienda/mi-cuenta/direcciones/${address.id}`)}>
                                            Eliminar
                                        </Button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </div>
        </Shell>
    );
}
