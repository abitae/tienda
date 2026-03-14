<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <title>{{ $document->full_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #111827; }
        h1 { font-size: 18px; margin-bottom: 8px; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th, td { border: 1px solid #d1d5db; padding: 6px; text-align: left; }
        .meta { margin-bottom: 8px; }
        .totals { margin-top: 12px; width: 45%; margin-left: auto; }
    </style>
</head>
<body>
    <h1>Comprobante {{ $document->full_number }}</h1>
    <div class="meta">Tipo: {{ $document->document_type }}</div>
    <div class="meta">Empresa: {{ $document->company?->legal_name ?? $document->company?->name }}</div>
    <div class="meta">Cliente: {{ $document->customer_name ?? 'Cliente varios' }}</div>
    <div class="meta">Documento cliente: {{ $document->customer_document_number }}</div>
    <div class="meta">Estado SUNAT: {{ $document->sunat_status }}</div>

    <table>
        <thead>
            <tr>
                <th>SKU</th>
                <th>Descripcion</th>
                <th>Cant.</th>
                <th>Valor Unit</th>
                <th>IGV</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($document->items as $item)
                <tr>
                    <td>{{ $item->sku }}</td>
                    <td>{{ $item->description }}</td>
                    <td>{{ $item->quantity }}</td>
                    <td>{{ number_format((float) $item->unit_value, 2) }}</td>
                    <td>{{ number_format((float) $item->igv_amount, 2) }}</td>
                    <td>{{ number_format((float) $item->line_total, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals">
        <tr><th>Base gravada</th><td>{{ number_format((float) $document->total_taxed, 2) }}</td></tr>
        <tr><th>IGV</th><td>{{ number_format((float) $document->total_igv, 2) }}</td></tr>
        <tr><th>Descuento</th><td>{{ number_format((float) $document->total_discount, 2) }}</td></tr>
        <tr><th>Total</th><td>{{ number_format((float) $document->total, 2) }}</td></tr>
    </table>
</body>
</html>
