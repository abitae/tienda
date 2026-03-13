<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Coupon;
use Illuminate\Database\Seeder;

class CouponSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $coupons = [
            [
                'code' => 'BIENVENIDO10',
                'type' => Coupon::TYPE_PERCENTAGE,
                'value' => 10,
                'min_order_amount' => 50,
                'max_discount_amount' => 25,
                'usage_limit' => 100,
                'used_count' => 0,
            ],
            [
                'code' => 'FLAT20',
                'type' => Coupon::TYPE_FIXED,
                'value' => 20,
                'min_order_amount' => 100,
                'max_discount_amount' => null,
                'usage_limit' => 50,
                'used_count' => 0,
            ],
            [
                'code' => 'VERANO25',
                'type' => Coupon::TYPE_PERCENTAGE,
                'value' => 25,
                'min_order_amount' => 200,
                'max_discount_amount' => 80,
                'usage_limit' => 200,
                'used_count' => 0,
            ],
            [
                'code' => '50SOLES',
                'type' => Coupon::TYPE_FIXED,
                'value' => 50,
                'min_order_amount' => 300,
                'max_discount_amount' => null,
                'usage_limit' => 80,
                'used_count' => 0,
            ],
            [
                'code' => 'BLACK15',
                'type' => Coupon::TYPE_PERCENTAGE,
                'value' => 15,
                'min_order_amount' => 80,
                'max_discount_amount' => 40,
                'usage_limit' => 150,
                'used_count' => 0,
            ],
            [
                'code' => 'PRIMERACOMPRA',
                'type' => Coupon::TYPE_PERCENTAGE,
                'value' => 12,
                'min_order_amount' => 60,
                'max_discount_amount' => 30,
                'usage_limit' => 500,
                'used_count' => 0,
            ],
            [
                'code' => 'ENVIOGRATIS',
                'type' => Coupon::TYPE_FIXED,
                'value' => 15,
                'min_order_amount' => 150,
                'max_discount_amount' => null,
                'usage_limit' => 100,
                'used_count' => 0,
            ],
            [
                'code' => 'TECH30',
                'type' => Coupon::TYPE_PERCENTAGE,
                'value' => 30,
                'min_order_amount' => 500,
                'max_discount_amount' => 150,
                'usage_limit' => 30,
                'used_count' => 0,
            ],
        ];

        foreach ($coupons as $data) {
            Coupon::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'code' => $data['code'],
                ],
                [
                    'type' => $data['type'],
                    'value' => $data['value'],
                    'min_order_amount' => $data['min_order_amount'],
                    'max_discount_amount' => $data['max_discount_amount'],
                    'usage_limit' => $data['usage_limit'],
                    'used_count' => $data['used_count'],
                    'starts_at' => now()->subDays(7),
                    'ends_at' => now()->addMonths(3),
                    'is_active' => true,
                ]
            );
        }
    }
}
