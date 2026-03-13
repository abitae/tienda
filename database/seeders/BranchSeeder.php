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

        $branches = [
            [
                'code' => 'MAIN',
                'name' => 'Sucursal Principal',
                'address' => 'Av. Ejemplo 123',
                'phone' => '+51 999 888 777',
                'email' => 'principal@tiendademo.com',
                'is_main' => true,
            ],
            [
                'code' => 'SUR',
                'name' => 'Sucursal Sur',
                'address' => 'Av. del Sol 456, Surco',
                'phone' => '+51 999 888 776',
                'email' => 'sur@tiendademo.com',
                'is_main' => false,
            ],
            [
                'code' => 'NORTE',
                'name' => 'Sucursal Norte',
                'address' => 'Av. Universitaria 789, Los Olivos',
                'phone' => '+51 999 888 775',
                'email' => 'norte@tiendademo.com',
                'is_main' => false,
            ],
            [
                'code' => 'CENTRO',
                'name' => 'Sucursal Centro',
                'address' => 'Jr. de la Unión 321, Lima Centro',
                'phone' => '+51 999 888 774',
                'email' => 'centro@tiendademo.com',
                'is_main' => false,
            ],
            [
                'code' => 'MIRAFLORES',
                'name' => 'Sucursal Miraflores',
                'address' => 'Av. Larco 1000, Miraflores',
                'phone' => '+51 999 888 773',
                'email' => 'miraflores@tiendademo.com',
                'is_main' => false,
            ],
        ];

        foreach ($branches as $data) {
            Branch::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'code' => $data['code'],
                ],
                [
                    'name' => $data['name'],
                    'address' => $data['address'],
                    'phone' => $data['phone'],
                    'email' => $data['email'],
                    'is_main' => $data['is_main'],
                    'is_active' => true,
                ]
            );
        }
    }
}
