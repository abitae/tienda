import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reportes', href: '/reports/sales' }, { title: 'Ventas', href: '/reports/sales' }];

export default function ReportsSales() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reporte de ventas" />
            <div className="p-4">
                <h1 className="text-xl font-semibold">Reporte de ventas</h1>
                <p className="text-muted-foreground">En desarrollo.</p>
            </div>
        </AppLayout>
    );
}
