<?php

namespace App\Enums;

final class OrderStatus
{
    public const PENDING = 'pending';
    public const PENDING_PAYMENT = 'pending_payment';
    public const CONFIRMED = 'confirmed';
    public const PROCESSING = 'processing';
    public const SHIPPED = 'shipped';
    public const DELIVERED = 'delivered';
    public const CANCELLED = 'cancelled';

    public static function values(): array
    {
        return [
            self::PENDING,
            self::PENDING_PAYMENT,
            self::CONFIRMED,
            self::PROCESSING,
            self::SHIPPED,
            self::DELIVERED,
            self::CANCELLED,
        ];
    }
}
