<?php

namespace App\Enums;

final class PaymentIntentStatus
{
    public const PENDING = 'pending';
    public const PROCESSING = 'processing';
    public const APPROVED = 'approved';
    public const FAILED = 'failed';
    public const EXPIRED = 'expired';
    public const CANCELLED = 'cancelled';
    public const REFUNDED = 'refunded';

    public static function values(): array
    {
        return [
            self::PENDING,
            self::PROCESSING,
            self::APPROVED,
            self::FAILED,
            self::EXPIRED,
            self::CANCELLED,
            self::REFUNDED,
        ];
    }
}
