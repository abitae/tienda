<?php

namespace App\Enums;

final class CartStatus
{
    public const ACTIVE = 'active';
    public const ABANDONED = 'abandoned';
    public const CONVERTED = 'converted';
    public const EXPIRED = 'expired';

    public static function values(): array
    {
        return [
            self::ACTIVE,
            self::ABANDONED,
            self::CONVERTED,
            self::EXPIRED,
        ];
    }
}
