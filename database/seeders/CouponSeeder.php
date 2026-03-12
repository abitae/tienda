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

        Coupon::firstOrCreate(
            [
                'company_id' => $company->id,
                'code' => 'BIENVENIDO10',
            ],
            [
                'type' => Coupon::TYPE_PERCENTAGE,
                'value' => 10,
                'min_order_amount' => 50,
                'max_discount_amount' => 25,
                'usage_limit' => 100,
                'used_count' => 0,
                'starts_at' => now(),
                'ends_at' => now()->addMonths(3),
                'is_active' => true,
            ]
        );

        Coupon::firstOrCreate(
            [
                'company_id' => $company->id,
                'code' => 'FLAT20',
            ],
            [
                'type' => Coupon::TYPE_FIXED,
                'value' => 20,
                'min_order_amount' => 100,
                'max_discount_amount' => null,
                'usage_limit' => 50,
                'used_count' => 0,
                'starts_at' => now(),
                'ends_at' => now()->addMonths(1),
                'is_active' => true,
            ]
        );
    }
}
