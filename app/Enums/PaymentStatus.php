<?php

namespace App\Enums;

final class PaymentStatus
{
    public const PENDING = 'pending';
    public const PARTIALLY_PAID = 'partially_paid';
    public const PAID = 'paid';
    public const REFUNDED = 'refunded';

    public static function values(): array
    {
        return [
            self::PENDING,
            self::PARTIALLY_PAID,
            self::PAID,
            self::REFUNDED,
        ];
    }
}
