<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
            color: #111827;
        }
        h1 {
            margin: 0 0 12px;
            font-size: 20px;
        }
        h2 {
            margin: 18px 0 8px;
            font-size: 14px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 16px;
        }
        th, td {
            border: 1px solid #d1d5db;
            padding: 6px 8px;
            text-align: left;
            vertical-align: top;
        }
        th {
            background: #f3f4f6;
        }
        .muted {
            color: #6b7280;
        }
    </style>
</head>
<body>
    <h1>{{ $title }}</h1>

    <h2>Filtros</h2>
    <table>
        <tbody>
        @foreach ($filters as $key => $value)
            <tr>
                <th>{{ $key }}</th>
                <td>{{ $value === null || $value === '' ? '—' : $value }}</td>
            </tr>
        @endforeach
        </tbody>
    </table>

    <h2>Resumen</h2>
    <table>
        <tbody>
        @foreach ($summary as $key => $value)
            <tr>
                <th>{{ $key }}</th>
                <td>{{ is_scalar($value) ? $value : json_encode($value) }}</td>
            </tr>
        @endforeach
        </tbody>
    </table>

    <h2>Detalle</h2>
    <table>
        <thead>
            <tr>
                @foreach ($columns as $label)
                    <th>{{ $label }}</th>
                @endforeach
            </tr>
        </thead>
        <tbody>
        @forelse ($rows as $row)
            <tr>
                @foreach (array_keys($columns) as $column)
                    <td>{{ $row[$column] ?? '—' }}</td>
                @endforeach
            </tr>
        @empty
            <tr>
                <td colspan="{{ count($columns) }}" class="muted">Sin datos para este reporte.</td>
            </tr>
        @endforelse
        </tbody>
    </table>
</body>
</html>
