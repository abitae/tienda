import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reportes', href: '/reports/sales-by-branch' }, { title: 'Ventas por sucursal', href: '/reports/sales-by-branch' }];

export default function ReportsSalesByBranch() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ventas por sucursal" />
            <div className="p-4">
                <h1 className="text-xl font-semibold">Ventas por sucursal</h1>
                <p className="text-muted-foreground">En desarrollo.</p>
            </div>
        </AppLayout>
    );
}
