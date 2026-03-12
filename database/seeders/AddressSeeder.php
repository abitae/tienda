<?php

namespace Database\Seeders;

use App\Models\Address;
use App\Models\Company;
use App\Models\Customer;
use Illuminate\Database\Seeder;

class AddressSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $customer = Customer::where('company_id', $company->id)->where('document_number', '10123456789')->first();
        if (! $customer) {
            return;
        }

        Address::firstOrCreate(
            [
                'company_id' => $company->id,
                'customer_id' => $customer->id,
                'type' => Address::TYPE_SHIPPING,
            ],
            [
                'recipient_name' => 'Juan Pérez Demo',
                'phone' => '+51 987 654 321',
                'country' => 'Peru',
                'state' => 'Lima',
                'city' => 'Lima',
                'district' => 'Miraflores',
                'address_line_1' => 'Av. Larco 123',
                'address_line_2' => 'Of. 456',
                'reference' => 'Frente al parque',
                'postal_code' => '15074',
                'is_default' => true,
            ]
        );

        Address::firstOrCreate(
            [
                'company_id' => $company->id,
                'customer_id' => $customer->id,
                'type' => Address::TYPE_BILLING,
            ],
            [
                'recipient_name' => 'Juan Pérez Demo',
                'phone' => '+51 987 654 321',
                'country' => 'Peru',
                'state' => 'Lima',
                'city' => 'Lima',
                'district' => 'Miraflores',
                'address_line_1' => 'Av. Larco 123',
                'is_default' => true,
            ]
        );
    }
}
