import { Head, Link } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchStockLowReport } from '@/services/report.service';
import type { StockLowItem } from '@/services/report.service';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Reportes', href: '/reports/stock-low' },
    { title: 'Stock bajo', href: '/reports/stock-low' },
];

export default function ReportsStockLow() {
    const [data, setData] = useState<StockLowItem[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const list = await fetchStockLowReport();
            setData(list);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error al cargar reporte');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reporte stock bajo" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-amber-500" />
                            Productos con stock bajo
                        </CardTitle>
                        <Link href="/product-stocks" className="text-sm text-primary hover:underline">
                            Ver stock por sucursal
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {error && <p className="mb-4 text-destructive">{error}</p>}
                        {loading && !data ? (
                            <Skeleton className="h-64 w-full" />
                        ) : Array.isArray(data) && data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="pb-2 text-left font-medium">Producto</th>
                                            <th className="pb-2 text-left font-medium">SKU</th>
                                            <th className="pb-2 text-left font-medium">Sucursal</th>
                                            <th className="pb-2 text-right font-medium">Stock actual</th>
                                            <th className="pb-2 text-right font-medium">Mínimo</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(data ?? []).map((row) => (
                                            <tr key={row.id} className="border-b last:border-0">
                                                <td className="py-2 font-medium">{row.product?.name ?? '—'}</td>
                                                <td className="py-2 text-muted-foreground">{row.product?.sku ?? '—'}</td>
                                                <td className="py-2 text-muted-foreground">{row.branch?.name ?? '—'}</td>
                                                <td className="py-2 text-right">{row.quantity}</td>
                                                <td className="py-2 text-right">{row.min_stock ?? '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-muted-foreground">No hay productos con stock bajo.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
