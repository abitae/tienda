import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reportes', href: '/reports/orders' }, { title: 'Pedidos', href: '/reports/orders' }];

export default function ReportsOrders() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reporte de pedidos" />
            <div className="p-4">
                <h1 className="text-xl font-semibold">Reporte de pedidos</h1>
                <p className="text-muted-foreground">En desarrollo.</p>
            </div>
        </AppLayout>
    );
}
