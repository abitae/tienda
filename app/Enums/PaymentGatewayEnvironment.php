<?php

namespace App\Enums;

final class PaymentGatewayEnvironment
{
    public const SANDBOX = 'sandbox';
    public const PRODUCTION = 'production';

    public static function values(): array
    {
        return [
            self::SANDBOX,
            self::PRODUCTION,
        ];
    }
}
