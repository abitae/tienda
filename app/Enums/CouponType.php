<?php

namespace App\Enums;

final class CouponType
{
    public const FIXED = 'fixed';
    public const PERCENTAGE = 'percentage';

    public static function values(): array
    {
        return [self::FIXED, self::PERCENTAGE];
    }
}
