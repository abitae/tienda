import { Head, Link } from '@inertiajs/react';
import { FileDigit, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { toastError, toastSuccess } from '@/lib/toast';
import { useRouteId } from '@/lib/use-route-id';
import {
    createCreditNote,
    fetchElectronicDocument,
    retryElectronicDocument,
} from '@/services/electronic-document.service';
import type { BreadcrumbItem } from '@/types';
import type { ElectronicDocument } from '@/types/entities';

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
}

export default function ElectronicDocumentsShow() {
    const id = useRouteId();
    const [document, setDocument] = useState<ElectronicDocument | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        if (!id) {
            return;
        }

        setLoading(true);

        try {
            setDocument(await fetchElectronicDocument(id));
        } catch {
            toastError('No se pudo cargar el comprobante');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        void load();
    }, [load]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Facturacion electronica', href: '/electronic-documents' },
        { title: document?.full_number ?? 'Detalle', href: '#' },
    ];

    if (loading && !document) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Comprobante" />
                <div className="p-4">
                    <Skeleton className="h-64 w-full" />
                </div>
            </AppLayout>
        );
    }

    if (!document) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="No encontrado" />
                <div className="p-4">Comprobante no encontrado.</div>
            </AppLayout>
        );
    }

    async function handleRetry() {
        await retryElectronicDocument(document.id);
        toastSuccess('Comprobante reencolado');
        await load();
    }

    async function handleCreditNote() {
        await createCreditNote(document.id);
        toastSuccess('Nota de credito encolada');
        await load();
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={document.full_number} />
            <div className="space-y-6 p-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                            <FileDigit className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold">{document.full_number}</h1>
                            <p className="text-sm text-muted-foreground">{document.sunat_status ?? document.status}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => void handleRetry()}>
                            <RefreshCw className="mr-2 size-4" />
                            Reintentar
                        </Button>
                        {document.document_type !== '07' && (
                            <Button variant="outline" onClick={() => void handleCreditNote()}>
                                Generar nota de credito
                            </Button>
                        )}
                        {document.pdf_path && (
                            <Button variant="outline" asChild>
                                <a
                                    href={`/api/v1/electronic-documents/${document.id}/pdf`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    PDF
                                </a>
                            </Button>
                        )}
                        {document.xml_signed_path && (
                            <Button variant="outline" asChild>
                                <a
                                    href={`/api/v1/electronic-documents/${document.id}/xml`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    XML
                                </a>
                            </Button>
                        )}
                        {document.cdr_zip_path && (
                            <Button variant="outline" asChild>
                                <a
                                    href={`/api/v1/electronic-documents/${document.id}/cdr`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    CDR
                                </a>
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Resumen</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <p>
                                <span className="text-muted-foreground">Pedido: </span>
                                <Link href={`/orders/${document.order_id}`} className="text-primary hover:underline">
                                    #{document.order_id}
                                </Link>
                            </p>
                            <p>
                                <span className="text-muted-foreground">Cliente: </span>
                                {document.customer_name ?? 'Cliente varios'}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Documento: </span>
                                {document.customer_document_number ?? '-'}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Codigo SUNAT: </span>
                                {document.sunat_code ?? '-'}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Descripcion SUNAT: </span>
                                {document.sunat_description ?? '-'}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Totales</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <p>
                                <span className="text-muted-foreground">Base gravada: </span>
                                {formatCurrency(document.total_taxed)}
                            </p>
                            <p>
                                <span className="text-muted-foreground">IGV: </span>
                                {formatCurrency(document.total_igv)}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Descuento: </span>
                                {formatCurrency(document.total_discount)}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Total: </span>
                                <strong>{formatCurrency(document.total)}</strong>
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Items</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Descripcion</TableHead>
                                    <TableHead>Cantidad</TableHead>
                                    <TableHead className="text-right">Precio</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {(document.items ?? []).map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>{item.description}</TableCell>
                                        <TableCell>{item.quantity}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(item.unit_price)}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(item.line_total)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
