<?php

namespace App\Enums;

final class SunatDocumentType
{
    public const FACTURA = '01';
    public const BOLETA = '03';
    public const CREDIT_NOTE = '07';

    public static function values(): array
    {
        return [
            self::FACTURA,
            self::BOLETA,
            self::CREDIT_NOTE,
        ];
    }
}
