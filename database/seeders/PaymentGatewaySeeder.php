<?php

namespace Database\Seeders;

use App\Enums\PaymentGatewayCode;
use App\Models\PaymentGateway;
use Illuminate\Database\Seeder;

class PaymentGatewaySeeder extends Seeder
{
    public function run(): void
    {
        $gateways = [
            ['code' => PaymentGatewayCode::CULQI, 'name' => 'Culqi', 'description' => 'Pasarela de pago Culqi (tarjetas, Yape, etc.)', 'is_active' => true],
            ['code' => PaymentGatewayCode::IZIPAY, 'name' => 'Izipay', 'description' => 'Pasarela Izipay (tarjetas, PagoEfectivo)', 'is_active' => true],
            ['code' => PaymentGatewayCode::MERCADOPAGO, 'name' => 'Mercado Pago', 'description' => 'Mercado Pago (tarjetas, billetera)', 'is_active' => true],
        ];

        foreach ($gateways as $attrs) {
            PaymentGateway::firstOrCreate(
                ['code' => $attrs['code']],
                $attrs
            );
        }
    }
}
