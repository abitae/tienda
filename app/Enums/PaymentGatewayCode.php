<?php

namespace App\Enums;

final class PaymentGatewayCode
{
    public const CULQI = 'culqi';
    public const IZIPAY = 'izipay';
    public const MERCADOPAGO = 'mercadopago';

    public static function values(): array
    {
        return [
            self::CULQI,
            self::IZIPAY,
            self::MERCADOPAGO,
        ];
    }
}
