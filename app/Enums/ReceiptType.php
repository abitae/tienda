<?php

namespace App\Enums;

final class ReceiptType
{
    public const SALES_NOTE_ONLY = 'sales_note_only';
    public const BOLETA = 'boleta';
    public const FACTURA = 'factura';

    public static function values(): array
    {
        return [
            self::SALES_NOTE_ONLY,
            self::BOLETA,
            self::FACTURA,
        ];
    }
}
