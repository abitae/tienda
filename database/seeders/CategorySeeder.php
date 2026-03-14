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

        $electronics = Category::updateOrCreate(
            ['company_id' => $company->id, 'slug' => 'electronics'],
            [
                'name' => 'Electronica',
                'description' => 'Celulares, computo y dispositivos conectados para el dia a dia.',
                'image' => 'https://picsum.photos/seed/category-electronics/1200/800',
                'sort_order' => 0,
                'is_active' => true,
            ]
        );

        Category::updateOrCreate(
            ['company_id' => $company->id, 'slug' => 'phones'],
            [
                'parent_id' => $electronics->id,
                'name' => 'Celulares',
                'description' => 'Smartphones y equipos liberados de distintas gamas.',
                'image' => 'https://picsum.photos/seed/category-phones/1200/800',
                'sort_order' => 0,
                'is_active' => true,
            ]
        );

        Category::updateOrCreate(
            ['company_id' => $company->id, 'slug' => 'laptops'],
            [
                'parent_id' => $electronics->id,
                'name' => 'Laptops',
                'description' => 'Portatiles, notebooks y estaciones de trabajo compactas.',
                'image' => 'https://picsum.photos/seed/category-laptops/1200/800',
                'sort_order' => 1,
                'is_active' => true,
            ]
        );

        Category::updateOrCreate(
            ['company_id' => $company->id, 'slug' => 'tablets'],
            [
                'parent_id' => $electronics->id,
                'name' => 'Tablets',
                'description' => 'Pantallas versatiles para trabajo, estudio y entretenimiento.',
                'image' => 'https://picsum.photos/seed/category-tablets/1200/800',
                'sort_order' => 2,
                'is_active' => true,
            ]
        );

        Category::updateOrCreate(
            ['company_id' => $company->id, 'slug' => 'accessories'],
            [
                'name' => 'Accesorios',
                'description' => 'Cables, fundas, cargadores y piezas para complementar la compra.',
                'image' => 'https://picsum.photos/seed/category-accessories/1200/800',
                'sort_order' => 1,
                'is_active' => true,
            ]
        );

        Category::updateOrCreate(
            ['company_id' => $company->id, 'slug' => 'audio'],
            [
                'name' => 'Audio',
                'description' => 'Audifonos, parlantes y equipos para sonido personal y hogar.',
                'image' => 'https://picsum.photos/seed/category-audio/1200/800',
                'sort_order' => 2,
                'is_active' => true,
            ]
        );

        Category::updateOrCreate(
            ['company_id' => $company->id, 'slug' => 'smartwatch'],
            [
                'name' => 'Smartwatch y wearables',
                'description' => 'Relojes inteligentes, bandas fitness y wearables conectados.',
                'image' => 'https://picsum.photos/seed/category-smartwatch/1200/800',
                'sort_order' => 3,
                'is_active' => true,
            ]
        );

        Category::updateOrCreate(
            ['company_id' => $company->id, 'slug' => 'home-appliances'],
            [
                'name' => 'Electrodomesticos',
                'description' => 'Pequenos electrodomesticos y soluciones practicas para la cocina y el hogar.',
                'image' => 'https://picsum.photos/seed/category-home/1200/800',
                'sort_order' => 4,
                'is_active' => true,
            ]
        );
    }
}
