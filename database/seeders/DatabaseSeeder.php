<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RoleAndPermissionSeeder::class,
            PaymentGatewaySeeder::class,
            CompanySeeder::class,
            BranchSeeder::class,
            UserSeeder::class,
            CompanyPaymentGatewaySeeder::class,
            BranchPaymentGatewaySeeder::class,
            CategorySeeder::class,
            BrandSeeder::class,
            TagSeeder::class,
            ProductSeeder::class,
            StorefrontSeeder::class,
            CustomerSeeder::class,
            AddressSeeder::class,
            CouponSeeder::class,
            OrderSeeder::class,
            PaymentIntentSeeder::class,
            PaymentSeeder::class,
            RefundSeeder::class,
        ]);
    }
}
