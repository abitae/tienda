import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reportes', href: '/reports/top-products' }, { title: 'Top productos', href: '/reports/top-products' }];

export default function ReportsTopProducts() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Top productos" />
            <div className="p-4">
                <h1 className="text-xl font-semibold">Top productos</h1>
                <p className="text-muted-foreground">En desarrollo.</p>
            </div>
        </AppLayout>
    );
}
