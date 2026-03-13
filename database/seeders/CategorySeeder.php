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
            ['name' => 'Electrónica', 'sort_order' => 0, 'is_active' => true]
        );

        Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'phones'],
            ['parent_id' => $electronics->id, 'name' => 'Celulares', 'sort_order' => 0, 'is_active' => true]
        );

        Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'laptops'],
            ['parent_id' => $electronics->id, 'name' => 'Laptops', 'sort_order' => 1, 'is_active' => true]
        );

        Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'tablets'],
            ['parent_id' => $electronics->id, 'name' => 'Tablets', 'sort_order' => 2, 'is_active' => true]
        );

        Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'accessories'],
            ['name' => 'Accesorios', 'sort_order' => 1, 'is_active' => true]
        );

        Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'audio'],
            ['name' => 'Audio', 'sort_order' => 2, 'is_active' => true]
        );

        Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'smartwatch'],
            ['name' => 'Smartwatch y wearables', 'sort_order' => 3, 'is_active' => true]
        );

        Category::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'home-appliances'],
            ['name' => 'Electrodomésticos', 'sort_order' => 4, 'is_active' => true]
        );
    }
}
