<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <title>{{ $salesNote->full_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #111827; }
        h1 { font-size: 18px; margin-bottom: 8px; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th, td { border: 1px solid #d1d5db; padding: 6px; text-align: left; }
        .meta { margin-bottom: 8px; }
        .totals { margin-top: 12px; width: 40%; margin-left: auto; }
    </style>
</head>
<body>
    <h1>Nota de Venta {{ $salesNote->full_number }}</h1>
    <div class="meta">Empresa: {{ $salesNote->company?->name }}</div>
    <div class="meta">Sucursal: {{ $salesNote->branch?->name }}</div>
    <div class="meta">Cliente: {{ $salesNote->customer_name ?? 'Cliente varios' }}</div>
    <div class="meta">Fecha: {{ optional($salesNote->issue_date)->format('Y-m-d H:i') }}</div>

    <table>
        <thead>
            <tr>
                <th>SKU</th>
                <th>Descripcion</th>
                <th>Cant.</th>
                <th>P. Unit</th>
                <th>Subtotal</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($salesNote->items as $item)
                <tr>
                    <td>{{ $item->sku }}</td>
                    <td>{{ $item->description }}</td>
                    <td>{{ $item->quantity }}</td>
                    <td>{{ number_format((float) $item->unit_price, 2) }}</td>
                    <td>{{ number_format((float) $item->subtotal, 2) }}</td>
                    <td>{{ number_format((float) $item->total, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals">
        <tr><th>Subtotal</th><td>{{ number_format((float) $salesNote->subtotal, 2) }}</td></tr>
        <tr><th>Impuestos</th><td>{{ number_format((float) $salesNote->tax_total, 2) }}</td></tr>
        <tr><th>Descuento</th><td>{{ number_format((float) $salesNote->discount_total, 2) }}</td></tr>
        <tr><th>Total</th><td>{{ number_format((float) $salesNote->total, 2) }}</td></tr>
    </table>
</body>
</html>
