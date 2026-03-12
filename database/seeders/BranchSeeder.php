<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\Company;
use Illuminate\Database\Seeder;

class BranchSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        Branch::firstOrCreate(
            [
                'company_id' => $company->id,
                'code' => 'MAIN',
            ],
            [
                'name' => 'Sucursal Principal',
                'address' => 'Av. Ejemplo 123',
                'phone' => '+51 999 888 777',
                'email' => 'principal@tiendademo.com',
                'is_main' => true,
                'is_active' => true,
            ]
        );
    }
}
