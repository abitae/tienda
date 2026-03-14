<?php

namespace App\Enums;

final class ShipmentGuideStatus
{
    public const QUEUED = 'queued';
    public const ACCEPTED = 'accepted';
    public const OBSERVED = 'observed';
    public const REJECTED = 'rejected';
    public const ERROR = 'error';
    public const CANCELLED = 'cancelled';

    public static function values(): array
    {
        return [
            self::QUEUED,
            self::ACCEPTED,
            self::OBSERVED,
            self::REJECTED,
            self::ERROR,
            self::CANCELLED,
        ];
    }
}
