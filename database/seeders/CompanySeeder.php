<?php

namespace Database\Seeders;

use App\Models\Company;
use Illuminate\Database\Seeder;

class CompanySeeder extends Seeder
{
    public function run(): void
    {
        Company::firstOrCreate(
            ['tax_id' => '20100000001'],
            [
                'name' => 'Tienda Demo SAC',
                'legal_name' => 'Tienda Demo Sociedad Anonima Cerrada',
                'email' => 'contacto@tiendademo.com',
                'phone' => '+51 999 888 777',
                'currency' => 'PEN',
                'timezone' => 'America/Lima',
                'country' => 'Peru',
                'city' => 'Lima',
                'address' => 'Av. Ejemplo 123',
                'is_active' => true,
            ]
        );
    }
}
