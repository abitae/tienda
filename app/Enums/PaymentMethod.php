<?php

namespace App\Enums;

final class PaymentMethod
{
    public const CASH = 'cash';
    public const CARD = 'card';
    public const TRANSFER = 'transfer';
    public const YAPE = 'yape';
    public const PLIN = 'plin';
    public const QR = 'qr';
    public const ONLINE_GATEWAY = 'online_gateway';

    public static function values(): array
    {
        return [
            self::CASH,
            self::CARD,
            self::TRANSFER,
            self::YAPE,
            self::PLIN,
            self::QR,
            self::ONLINE_GATEWAY,
        ];
    }
}
