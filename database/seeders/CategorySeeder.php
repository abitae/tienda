<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Company;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $electronics = Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'electronics'],
            ['name' => 'Electronics', 'sort_order' => 0, 'is_active' => true]
        );

        Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'phones'],
            ['parent_id' => $electronics->id, 'name' => 'Phones', 'sort_order' => 0, 'is_active' => true]
        );

        Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'accessories'],
            ['name' => 'Accessories', 'sort_order' => 1, 'is_active' => true]
        );
    }
}
