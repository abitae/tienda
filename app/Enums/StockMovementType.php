<?php

namespace App\Enums;

final class StockMovementType
{
    public const IN = 'in';
    public const OUT = 'out';
    public const SALE = 'sale';
    public const RETURN = 'return';
    public const ADJUSTMENT = 'adjustment';
    public const TRANSFER = 'transfer';

    public static function values(): array
    {
        return [
            self::IN,
            self::OUT,
            self::SALE,
            self::RETURN,
            self::ADJUSTMENT,
            self::TRANSFER,
        ];
    }
}
