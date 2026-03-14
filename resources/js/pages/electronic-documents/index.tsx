import { Head, Link } from '@inertiajs/react';
import { FileDigit } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { fetchElectronicDocuments } from '@/services/electronic-document.service';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedResponse } from '@/types/api';
import type { ElectronicDocument } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Facturacion electronica', href: '/electronic-documents' }];

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
}

const typeLabels: Record<string, string> = { '01': 'Factura', '03': 'Boleta', '07': 'Nota credito' };

export default function ElectronicDocumentsIndex() {
    const [result, setResult] = useState<PaginatedResponse<ElectronicDocument> | null>(null);
    const [loading, setLoading] = useState(true);
    const [type, setType] = useState('all');

    const load = useCallback(async () => {
        setLoading(true);

        try {
            const data = await fetchElectronicDocuments(type === 'all' ? undefined : { document_type: type });

            setResult(data);
        } finally {
            setLoading(false);
        }
    }, [type]);

    useEffect(() => {
        void load();
    }, [load]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Facturacion electronica" />
            <div className="p-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <FileDigit className="h-5 w-5" />
                            Boletas, facturas y notas de credito
                        </CardTitle>
                        <Select value={type} onValueChange={setType}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Tipo" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos</SelectItem>
                                <SelectItem value="03">Boletas</SelectItem>
                                <SelectItem value="01">Facturas</SelectItem>
                                <SelectItem value="07">Notas de credito</SelectItem>
                            </SelectContent>
                        </Select>
                    </CardHeader>
                    <CardContent>
                        {loading && !result ? (
                            <Skeleton className="h-64 w-full" />
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Numero</TableHead>
                                        <TableHead>Tipo</TableHead>
                                        <TableHead>Pedido</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead>Cliente</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                        <TableHead className="text-right">Accion</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(result?.data ?? []).map((document) => (
                                        <TableRow key={document.id}>
                                            <TableCell className="font-medium">{document.full_number}</TableCell>
                                            <TableCell>{typeLabels[document.document_type] ?? document.document_type}</TableCell>
                                            <TableCell>
                                                <Link href={`/orders/${document.order_id}`} className="text-primary hover:underline">
                                                    Pedido #{document.order_id}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{document.sunat_status ?? document.status}</TableCell>
                                            <TableCell>{document.customer_name ?? 'Cliente varios'}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(document.total)}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/electronic-documents/${document.id}`}>Ver</Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
