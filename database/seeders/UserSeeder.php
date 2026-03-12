<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\Company;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        $branch = $company ? Branch::where('company_id', $company->id)->where('code', 'MAIN')->first() : null;

        $admin = User::firstOrCreate(
            ['email' => 'admin@demo.com'],
            [
                'company_id' => $company?->id,
                'branch_id' => $branch?->id,
                'name' => 'Admin',
                'last_name' => 'Demo',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]
        );
        $admin->syncRoles(['admin_company']);

        $superadmin = User::firstOrCreate(
            ['email' => 'superadmin@demo.com'],
            [
                'company_id' => null,
                'branch_id' => null,
                'name' => 'Super',
                'last_name' => 'Admin',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]
        );
        $superadmin->syncRoles(['superadmin']);
    }
}
