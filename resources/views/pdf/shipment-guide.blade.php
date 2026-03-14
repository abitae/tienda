<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <title>{{ $guide->full_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #111827; }
        h1 { font-size: 18px; margin-bottom: 8px; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th, td { border: 1px solid #d1d5db; padding: 6px; text-align: left; }
    </style>
</head>
<body>
    <h1>Guia de Remision {{ $guide->full_number }}</h1>
    <p>Motivo: {{ $guide->transfer_reason_description }}</p>
    <p>Salida: {{ $guide->departure_address }}</p>
    <p>Llegada: {{ $guide->arrival_address }}</p>
    <p>Destinatario: {{ $guide->recipient_name }}</p>

    <table>
        <thead>
            <tr>
                <th>SKU</th>
                <th>Descripcion</th>
                <th>Unidad</th>
                <th>Cantidad</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($guide->items as $item)
                <tr>
                    <td>{{ $item->sku }}</td>
                    <td>{{ $item->description }}</td>
                    <td>{{ $item->unit_code }}</td>
                    <td>{{ $item->quantity }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
