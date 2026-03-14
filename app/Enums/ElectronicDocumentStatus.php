<?php

namespace App\Enums;

final class ElectronicDocumentStatus
{
    public const QUEUED = 'queued';
    public const VALIDATING = 'validating';
    public const SIGNING = 'signing';
    public const SIGNED = 'signed';
    public const SENDING = 'sending';
    public const SENT = 'sent';
    public const ACCEPTED = 'accepted';
    public const OBSERVED = 'observed';
    public const REJECTED = 'rejected';
    public const ERROR = 'error';
    public const CANCELLED = 'cancelled';

    public static function values(): array
    {
        return [
            self::QUEUED,
            self::VALIDATING,
            self::SIGNING,
            self::SIGNED,
            self::SENDING,
            self::SENT,
            self::ACCEPTED,
            self::OBSERVED,
            self::REJECTED,
            self::ERROR,
            self::CANCELLED,
        ];
    }
}
