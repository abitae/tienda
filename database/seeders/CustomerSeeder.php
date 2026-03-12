<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Customer;
use Illuminate\Database\Seeder;

class CustomerSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        Customer::firstOrCreate(
            [
                'company_id' => $company->id,
                'document_number' => '10123456789',
            ],
            [
                'first_name' => 'Juan',
                'last_name' => 'Pérez Demo',
                'document_type' => Customer::DOCUMENT_TYPE_DNI,
                'email' => 'juan.perez@demo.com',
                'phone' => '+51 987 654 321',
                'is_active' => true,
            ]
        );

        Customer::firstOrCreate(
            [
                'company_id' => $company->id,
                'document_number' => '20198765432',
            ],
            [
                'first_name' => 'María',
                'last_name' => 'García Demo',
                'document_type' => Customer::DOCUMENT_TYPE_RUC,
                'email' => 'maria.garcia@demo.com',
                'phone' => '+51 976 543 210',
                'is_active' => true,
            ]
        );
    }
}
