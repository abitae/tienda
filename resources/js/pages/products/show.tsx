import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchProduct } from '@/services/product.service';
import { useRouteId } from '@/lib/use-route-id';
import { toastError } from '@/lib/toast';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

function formatPrice(value: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
}

export default function ProductsShow() {
    const id = useRouteId();
    const [product, setProduct] = useState<Awaited<ReturnType<typeof fetchProduct>> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }
        fetchProduct(id)
            .then(setProduct)
            .catch(() => toastError('No se pudo cargar el producto'))
            .finally(() => setLoading(false));
    }, [id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Productos', href: '/products' },
        { title: product?.name ?? 'Detalle', href: '#' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Detalle producto" />
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!product) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Producto no encontrado" />
                <div className="p-4">
                    <p className="text-muted-foreground">Producto no encontrado.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/products">Volver a productos</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={product.name} />
            <div className="p-4 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <Package className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{product.name}</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge variant={product.is_active ? 'default' : 'secondary'}>{product.status}</Badge>
                                {product.featured && <Badge variant="outline">Destacado</Badge>}
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href="/products">Volver</Link>
                        </Button>
                        <Button asChild>
                            <Link href={`/products/${id}/edit`}>Editar</Link>
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Datos del producto</CardTitle>
                        <CardDescription>SKU: {product.sku} · Categoría: {product.category?.name ?? '—'}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Nombre</p>
                                <p className="text-sm">{product.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">SKU</p>
                                <p className="text-sm">{product.sku}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Precio</p>
                                <p className="text-sm">{formatPrice(product.price)}</p>
                            </div>
                            {product.sale_price && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Precio oferta</p>
                                    <p className="text-sm">{formatPrice(product.sale_price)}</p>
                                </div>
                            )}
                            {product.cost_price && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Costo</p>
                                    <p className="text-sm">{formatPrice(product.cost_price)}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Categoría</p>
                                <p className="text-sm">{product.category?.name ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Stock</p>
                                <p className="text-sm">{product.track_stock ? 'Se controla stock' : 'No se controla'}</p>
                            </div>
                            {product.tags && product.tags.length > 0 && (
                                <div className="sm:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground">Etiquetas</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {product.tags.map((t) => (
                                            <Badge key={t.id} variant="outline">{t.name}</Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        {(product.short_description || product.description) && (
                            <>
                                <Separator />
                                {product.short_description && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Descripción corta</p>
                                        <p className="text-sm">{product.short_description}</p>
                                    </div>
                                )}
                                {product.description && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Descripción</p>
                                        <p className="text-sm whitespace-pre-wrap">{product.description}</p>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
