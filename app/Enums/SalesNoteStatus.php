<?php

namespace App\Enums;

final class SalesNoteStatus
{
    public const ISSUED = 'issued';
    public const PAID_PARTIAL = 'paid_partial';
    public const PAID = 'paid';
    public const CANCELLED = 'cancelled';

    public static function values(): array
    {
        return [
            self::ISSUED,
            self::PAID_PARTIAL,
            self::PAID,
            self::CANCELLED,
        ];
    }
}
