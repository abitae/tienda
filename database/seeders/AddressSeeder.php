<?php

namespace Database\Seeders;

use App\Models\Address;
use App\Models\Company;
use App\Models\Customer;
use Illuminate\Database\Seeder;

class AddressSeeder extends Seeder
{
    private const DISTRICTS = ['Miraflores', 'Surco', 'San Isidro', 'La Molina', 'Jesus María', 'Lince', 'Los Olivos', 'Comas', 'Ate', 'Santiago de Surco', 'Barranco', 'Pueblo Libre', 'Magdalena', 'Cercado de Lima'];

    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $customers = Customer::where('company_id', $company->id)->get();
        if ($customers->isEmpty()) {
            return;
        }

        foreach ($customers as $index => $customer) {
            $fullName = $customer->first_name . ' ' . $customer->last_name;
            $district = self::DISTRICTS[$index % count(self::DISTRICTS)];

            Address::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'customer_id' => $customer->id,
                    'type' => Address::TYPE_SHIPPING,
                ],
                [
                    'recipient_name' => $fullName,
                    'phone' => $customer->phone ?? '+51 999 000 000',
                    'country' => 'Peru',
                    'state' => 'Lima',
                    'city' => 'Lima',
                    'district' => $district,
                    'address_line_1' => 'Av. ' . ['Larco', 'Angamos', 'Benavides', 'Surco', 'Javier Prado'][$index % 5] . ' ' . rand(100, 999),
                    'address_line_2' => $index % 3 === 0 ? 'Of. ' . ($index + 1) : null,
                    'reference' => 'Ref. ' . $district,
                    'postal_code' => '150' . str_pad((string) (($index % 50) + 1), 2, '0', STR_PAD_LEFT),
                    'is_default' => true,
                ]
            );

            if ($index % 2 === 0) {
                Address::firstOrCreate(
                    [
                        'company_id' => $company->id,
                        'customer_id' => $customer->id,
                        'type' => Address::TYPE_BILLING,
                    ],
                    [
                        'recipient_name' => $fullName,
                        'phone' => $customer->phone ?? '+51 999 000 000',
                        'country' => 'Peru',
                        'state' => 'Lima',
                        'city' => 'Lima',
                        'district' => $district,
                        'address_line_1' => 'Av. Billing ' . rand(1, 99),
                        'is_default' => true,
                    ]
                );
            }
        }
    }
}
