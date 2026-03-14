<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Company;
use Illuminate\Database\Seeder;

class BrandSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();

        if (! $company) {
            return;
        }

        $brands = [
            [
                'name' => 'Pulse',
                'slug' => 'pulse',
                'description' => 'Electronica de consumo con foco en audio, movilidad y accesorios premium.',
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Nova',
                'slug' => 'nova',
                'description' => 'Linea moderna de smartphones, tablets y computo ligero.',
                'is_featured' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'Volt',
                'slug' => 'volt',
                'description' => 'Accesorios de energia, carga rapida y perifericos para uso intensivo.',
                'is_featured' => true,
                'sort_order' => 3,
            ],
            [
                'name' => 'Casa Viva',
                'slug' => 'casa-viva',
                'description' => 'Electrodomesticos compactos para cocina y hogar urbano.',
                'is_featured' => true,
                'sort_order' => 4,
            ],
            [
                'name' => 'Orbit',
                'slug' => 'orbit',
                'description' => 'Wearables y productos conectados para actividad diaria.',
                'is_featured' => true,
                'sort_order' => 5,
            ],
            [
                'name' => 'Studio',
                'slug' => 'studio',
                'description' => 'Equipos de trabajo, pantallas y herramientas para creador digital.',
                'is_featured' => false,
                'sort_order' => 6,
            ],
        ];

        foreach ($brands as $brand) {
            $label = rawurlencode(str_replace(' ', '+', $brand['name']));

            Brand::updateOrCreate(
                [
                    'company_id' => $company->id,
                    'slug' => $brand['slug'],
                ],
                [
                    'name' => $brand['name'],
                    'description' => $brand['description'],
                    'logo' => "https://dummyimage.com/320x120/0f172a/ffffff.png&text={$label}",
                    'cover_image' => "https://picsum.photos/seed/brand-{$brand['slug']}/1600/900",
                    'is_active' => true,
                    'is_featured' => $brand['is_featured'],
                    'sort_order' => $brand['sort_order'],
                    'seo_title' => $brand['name'].' | Tienda Demo',
                    'seo_description' => $brand['description'],
                ]
            );
        }
    }
}
