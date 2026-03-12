<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        $guard = 'web';

        Permission::unguard();
        $permissions = [
            'companies.view', 'companies.create', 'companies.update', 'companies.delete',
            'branches.view', 'branches.create', 'branches.update', 'branches.delete',
            'users.view', 'users.create', 'users.update', 'users.delete',
            'payment-gateways.view', 'payment-gateways.create', 'payment-gateways.update', 'payment-gateways.delete',
            'payment-intents.view',
            'payment-webhooks.view',
            'payments.view', 'payments.refund',
        ];
        foreach ($permissions as $name) {
            Permission::firstOrCreate(['name' => $name, 'guard_name' => $guard]);
        }
        Permission::reguard();

        $superadmin = Role::firstOrCreate(['name' => 'superadmin', 'guard_name' => $guard]);
        $superadmin->givePermissionTo(Permission::all());

        $adminCompany = Role::firstOrCreate(['name' => 'admin_company', 'guard_name' => $guard]);
        $adminCompany->givePermissionTo([
            'companies.view', 'companies.update',
            'branches.view', 'branches.create', 'branches.update', 'branches.delete',
            'users.view', 'users.create', 'users.update', 'users.delete',
            'payment-gateways.view', 'payment-gateways.create', 'payment-gateways.update', 'payment-gateways.delete',
            'payment-intents.view', 'payment-webhooks.view', 'payments.view', 'payments.refund',
        ]);

        Role::firstOrCreate(['name' => 'manager_branch', 'guard_name' => $guard]);
        Role::firstOrCreate(['name' => 'seller', 'guard_name' => $guard]);
    }
}
