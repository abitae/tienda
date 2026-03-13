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

        $firstNames = ['Juan', 'María', 'Carlos', 'Ana', 'Luis', 'Rosa', 'Pedro', 'Lucía', 'José', 'Elena', 'Miguel', 'Carmen', 'Fernando', 'Patricia', 'Roberto', 'Laura', 'Daniel', 'Sofia', 'Jorge', 'Isabel', 'Pablo', 'Andrea', 'Antonio', 'Valeria', 'Francisco', 'Claudia', 'Diego', 'Mónica', 'Ricardo', 'Gabriela'];
        $lastNames = ['Pérez', 'García', 'López', 'Martínez', 'González', 'Rodríguez', 'Hernández', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Cruz', 'Morales', 'Reyes', 'Jiménez', 'Ortiz', 'Chávez', 'Ramos', 'Vargas', 'Castillo', 'Mendoza', 'Silva', 'Romero', 'Herrera', 'Medina', 'Aguilar', 'Vega'];

        Customer::firstOrCreate(
            ['company_id' => $company->id, 'document_number' => '10123456789'],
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
            ['company_id' => $company->id, 'document_number' => '20198765432'],
            [
                'first_name' => 'María',
                'last_name' => 'García Demo',
                'document_type' => Customer::DOCUMENT_TYPE_RUC,
                'email' => 'maria.garcia@demo.com',
                'phone' => '+51 976 543 210',
                'is_active' => true,
            ]
        );

        for ($i = 3; $i <= 30; $i++) {
            $doc = '1' . str_pad((string) (10000000 + $i), 8, '0', STR_PAD_LEFT);
            $firstName = $firstNames[($i - 1) % count($firstNames)];
            $lastName = $lastNames[($i - 1) % count($lastNames)];
            Customer::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'document_number' => $doc,
                ],
                [
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'document_type' => Customer::DOCUMENT_TYPE_DNI,
                    'email' => strtolower($firstName . '.' . $lastName) . $i . '@demo.com',
                    'phone' => '+51 9' . rand(70, 99) . ' ' . rand(100, 999) . ' ' . rand(100, 999),
                    'is_active' => true,
                ]
            );
        }
    }
}
