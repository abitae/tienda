<?php

namespace App\Services\Payments;

use App\Contracts\Payments\PaymentGatewayInterface;
use App\Enums\PaymentGatewayCode;
use App\Models\PaymentGateway;

class PaymentGatewayFactory
{
    public function make(PaymentGateway|string $gateway): PaymentGatewayInterface
    {
        $code = $gateway instanceof PaymentGateway ? $gateway->code : $gateway;
        return match ($code) {
            PaymentGatewayCode::CULQI => app(CulqiGatewayService::class),
            PaymentGatewayCode::IZIPAY => app(IzipayGatewayService::class),
            PaymentGatewayCode::MERCADOPAGO => app(MercadoPagoGatewayService::class),
            default => throw new \InvalidArgumentException("Unknown payment gateway: {$code}"),
        };
    }
}
