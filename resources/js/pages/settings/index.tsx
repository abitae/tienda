import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Configuración', href: '/settings' }];

export default function SettingsIndex() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Configuración" />
            <div className="p-4">
                <h1 className="text-xl font-semibold">Configuración</h1>
                <p className="text-muted-foreground">Ajustes del sistema y empresa.</p>
            </div>
        </AppLayout>
    );
}
