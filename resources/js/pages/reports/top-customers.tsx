import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reportes', href: '/reports/top-customers' }, { title: 'Top clientes', href: '/reports/top-customers' }];

export default function ReportsTopCustomers() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Top clientes" />
            <div className="p-4">
                <h1 className="text-xl font-semibold">Top clientes</h1>
                <p className="text-muted-foreground">En desarrollo.</p>
            </div>
        </AppLayout>
    );
}
