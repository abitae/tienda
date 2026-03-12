<?php

namespace App\Enums;

final class AddressType
{
    public const SHIPPING = 'shipping';
    public const BILLING = 'billing';
    public const PERSONAL = 'personal';

    public static function values(): array
    {
        return [self::SHIPPING, self::BILLING, self::PERSONAL];
    }
}
