<?php

namespace App\Enums;

final class PaymentWebhookStatus
{
    public const RECEIVED = 'received';
    public const PROCESSED = 'processed';
    public const FAILED = 'failed';
    public const IGNORED = 'ignored';

    public static function values(): array
    {
        return [
            self::RECEIVED,
            self::PROCESSED,
            self::FAILED,
            self::IGNORED,
        ];
    }
}
