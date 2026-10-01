<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Company;
use App\Models\StorefrontBanner;
use App\Models\StorefrontCategoryFloor;
use App\Models\StorefrontFeatureGroup;
use App\Models\StorefrontSetting;
use Illuminate\Database\Seeder;

class StorefrontSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();

        if (! $company) {
            return;
        }

        $this->seedSettings($company->id);
        $this->seedBanners($company->id);
        $this->seedBenefits($company->id);
        $this->seedFooter($company->id);
        $this->seedFloors($company->id);
    }

    private function seedSettings(int $companyId): void
    {
        StorefrontSetting::updateOrCreate(
            ['company_id' => $companyId],
            [
                'template_key' => 'megastore',
                'accent_color' => '#fd9636',
                'accent_color_soft' => '#5bc694',
                'store_name' => 'Open9 Tecnologia',
                'store_tagline' => 'Servidores, workstations y servicios',
                'store_description' => 'Venta de servidores, workstations e implementacion tecnologica con soporte, garantia y entrega en sucursal.',
                'topbar_message' => 'Servidores, workstations e implementacion con soporte.',
                'hero_search_placeholder' => 'Busca servidores, workstations o SKU',
                'home_categories_title' => 'Equipos por linea',
                'home_categories_subtitle' => 'Servidores, puestos de trabajo y componentes.',
                'home_brands_title' => 'Marcas de infraestructura',
                'home_brands_subtitle' => 'Fabricantes para datacenter y escritorio profesional.',
                'home_featured_title' => 'Equipos destacados',
                'home_featured_subtitle' => 'Servidores y workstations listos para cotizar.',
                'topbar_links' => [
                    ['label' => 'Servicios', 'url' => '/tienda#servicios'],
                    ['label' => 'Ofertas', 'url' => '/tienda/ofertas'],
                    ['label' => 'Mi cuenta', 'url' => '/tienda/mi-cuenta'],
                ],
                'store_policies' => [
                    ['label' => 'Servidores', 'value' => 'Rack, torre y almacenamiento para produccion.'],
                    ['label' => 'Workstations', 'value' => 'Estaciones para diseno, ingenieria y desarrollo.'],
                    ['label' => 'Implementacion', 'value' => 'Despliegue, configuracion y puesta en marcha.'],
                    ['label' => 'Soporte', 'value' => 'Garantia de fabricante y atencion tecnica.'],
                ],
                'social_links' => [
                    ['label' => 'Instagram', 'url' => 'https://instagram.com'],
                    ['label' => 'Facebook', 'url' => 'https://facebook.com'],
                    ['label' => 'WhatsApp', 'url' => 'https://wa.me'],
                ],
                'payment_badges' => [
                    ['label' => 'Visa'],
                    ['label' => 'Mastercard'],
                    ['label' => 'Yape'],
                    ['label' => 'Financiamiento'],
                ],
                'home_featured_cards' => [
                    ['title' => 'Servidores', 'eyebrow' => 'Infraestructura', 'description' => 'Equipos rack y torre para virtualizacion, bases de datos y cargas criticas.', 'cta_label' => 'Ver catalogo', 'cta_url' => '/tienda/catalogo', 'product_source' => 'featured'],
                    ['title' => 'Workstations', 'eyebrow' => 'Puestos de trabajo', 'description' => 'Estaciones para CAD, render, desarrollo y operacion diaria.', 'cta_label' => 'Ver equipos', 'cta_url' => '/tienda/buscar?search=workstation', 'product_source' => 'latest'],
                    ['title' => 'Servicios', 'eyebrow' => 'Implementacion', 'description' => 'Instalacion, migracion, soporte y garantia sobre tu infraestructura.', 'cta_label' => 'Ver ofertas', 'cta_url' => '/tienda/ofertas', 'product_source' => 'sale'],
                ],
                'newsletter_title' => 'Novedades de infraestructura y soporte',
                'newsletter_description' => 'Servidores, workstations y servicios tecnologicos en tu correo.',
                'footer_legal' => 'Open9 Tecnologia. Precios, stock y servicios sujetos a disponibilidad.',
            ]
        );
    }

    private function seedBanners(int $companyId): void
    {
        $banners = [
            [
                'section_key' => 'hero_main',
                'title' => 'Servidores listos para produccion',
                'subtitle' => 'Open9 Tecnologia',
                'description' => 'Rack, almacenamiento y workstations con implementacion y soporte.',
                'image' => 'https://picsum.photos/seed/tech-hero-main/1600/1000',
                'mobile_image' => 'https://picsum.photos/seed/tech-hero-main-m/900/1200',
                'cta_label' => 'Ver equipos',
                'cta_url' => '/tienda/catalogo',
                'badge' => 'Infraestructura',
                'background_style' => 'dark',
                'sort_order' => 10,
            ],
            [
                'section_key' => 'hero_secondary_left',
                'title' => 'Workstations',
                'subtitle' => null,
                'description' => 'Estaciones para diseno, ingenieria y desarrollo.',
                'image' => 'https://picsum.photos/seed/tech-hero-left/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/tech-hero-left-m/900/1200',
                'cta_label' => 'Ver puestos',
                'cta_url' => '/tienda/buscar?search=workstation',
                'badge' => 'Escritorio',
                'background_style' => 'dark',
                'sort_order' => 20,
            ],
            [
                'section_key' => 'hero_secondary_right',
                'title' => 'Servidores rack',
                'subtitle' => null,
                'description' => 'Capacidad para virtualizacion y cargas criticas.',
                'image' => 'https://picsum.photos/seed/tech-hero-right/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/tech-hero-right-m/900/1200',
                'cta_label' => 'Ver servidores',
                'cta_url' => '/tienda/buscar?search=servidor',
                'badge' => 'Datacenter',
                'background_style' => 'dark',
                'sort_order' => 30,
            ],
            [
                'section_key' => 'hero_side_promo',
                'title' => 'Implementacion en sitio',
                'subtitle' => null,
                'description' => 'Despliegue, configuracion y entrega en sucursal.',
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Ver servicios',
                'cta_url' => '/tienda#servicios',
                'badge' => 'Servicios',
                'background_style' => 'light',
                'sort_order' => 40,
            ],
            [
                'section_key' => 'promo_primary',
                'title' => 'Infraestructura en campana',
                'subtitle' => null,
                'description' => 'Servidores y workstations con soporte de implementacion.',
                'image' => 'https://picsum.photos/seed/tech-promo-primary/1600/700',
                'mobile_image' => 'https://picsum.photos/seed/tech-promo-primary-m/900/1200',
                'cta_label' => 'Ver ofertas',
                'cta_url' => '/tienda/ofertas',
                'badge' => 'Proyectos',
                'background_style' => 'accent',
                'sort_order' => 50,
            ],
            [
                'section_key' => 'promo_secondary',
                'title' => 'Marcas de datacenter',
                'subtitle' => null,
                'description' => 'Fabricantes para servidores, storage y puestos profesionales.',
                'image' => 'https://picsum.photos/seed/tech-promo-secondary/1600/700',
                'mobile_image' => 'https://picsum.photos/seed/tech-promo-secondary-m/900/1200',
                'cta_label' => 'Ver marcas',
                'cta_url' => '/tienda/marcas',
                'badge' => 'Partners',
                'background_style' => 'accent',
                'sort_order' => 60,
            ],
            [
                'section_key' => 'promo_rail_1',
                'title' => 'Servidores rack',
                'subtitle' => null,
                'description' => null,
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Ver',
                'cta_url' => '/tienda/buscar?search=servidor',
                'badge' => 'Rack',
                'background_style' => 'accent',
                'sort_order' => 71,
            ],
            [
                'section_key' => 'promo_rail_2',
                'title' => 'Workstations',
                'subtitle' => null,
                'description' => null,
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Ver',
                'cta_url' => '/tienda/buscar?search=workstation',
                'badge' => 'Desk',
                'background_style' => 'accent',
                'sort_order' => 72,
            ],
            [
                'section_key' => 'promo_rail_3',
                'title' => 'Implementacion',
                'subtitle' => null,
                'description' => null,
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Servicios',
                'cta_url' => '/tienda#servicios',
                'badge' => 'Deploy',
                'background_style' => 'accent',
                'sort_order' => 73,
            ],
            [
                'section_key' => 'promo_rail_4',
                'title' => 'Soporte y garantia',
                'subtitle' => null,
                'description' => null,
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Catalogo',
                'cta_url' => '/tienda/catalogo',
                'badge' => 'SLA',
                'background_style' => 'accent',
                'sort_order' => 74,
            ],
            [
                'section_key' => 'floor_phones_banner',
                'title' => 'Linea de servidores',
                'subtitle' => null,
                'description' => 'Floor comercial sobre categorias existentes del catalogo.',
                'image' => 'https://picsum.photos/seed/tech-floor-1/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/tech-floor-1-m/900/1200',
                'cta_label' => 'Ver categoria',
                'cta_url' => '/tienda/catalogo?category=phones',
                'badge' => 'Floor',
                'background_style' => 'dark',
                'sort_order' => 110,
            ],
            [
                'section_key' => 'floor_laptops_banner',
                'title' => 'Workstations y puestos',
                'subtitle' => null,
                'description' => 'Equipos de escritorio profesional visibles en el home.',
                'image' => 'https://picsum.photos/seed/tech-floor-2/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/tech-floor-2-m/900/1200',
                'cta_label' => 'Ver mas',
                'cta_url' => '/tienda/catalogo?category=laptops',
                'badge' => 'Floor',
                'background_style' => 'dark',
                'sort_order' => 120,
            ],
            [
                'section_key' => 'floor_audio_banner',
                'title' => 'Componentes y servicios',
                'subtitle' => null,
                'description' => 'Bloque de floor con productos del catalogo actual.',
                'image' => 'https://picsum.photos/seed/tech-floor-3/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/tech-floor-3-m/900/1200',
                'cta_label' => 'Ver mas',
                'cta_url' => '/tienda/catalogo?category=audio',
                'badge' => 'Floor',
                'background_style' => 'dark',
                'sort_order' => 130,
            ],
        ];

        foreach ($banners as $banner) {
            StorefrontBanner::updateOrCreate(
                [
                    'company_id' => $companyId,
                    'section_key' => $banner['section_key'],
                    'sort_order' => $banner['sort_order'],
                ],
                array_merge($banner, [
                    'is_active' => true,
                    'starts_at' => null,
                    'ends_at' => null,
                ])
            );
        }
    }

    private function seedBenefits(int $companyId): void
    {
        $group = StorefrontFeatureGroup::updateOrCreate(
            [
                'company_id' => $companyId,
                'section_key' => 'benefits_strip',
                'group_type' => 'benefits',
            ],
            [
                'title' => 'Por que Open9 Tecnologia',
                'subtitle' => 'Infraestructura con respaldo',
                'icon' => null,
                'is_active' => true,
                'sort_order' => 10,
            ]
        );

        $items = [
            ['title' => 'Servidores', 'description' => 'Rack, torre y almacenamiento para produccion.', 'icon' => 'server', 'sort_order' => 10],
            ['title' => 'Workstations', 'description' => 'Puestos para diseno, ingenieria y desarrollo.', 'icon' => 'monitor', 'sort_order' => 20],
            ['title' => 'Implementacion', 'description' => 'Instalacion, migracion y puesta en marcha.', 'icon' => 'cloud', 'sort_order' => 30],
            ['title' => 'Soporte', 'description' => 'Garantia de fabricante y atencion tecnica.', 'icon' => 'shield', 'sort_order' => 40],
        ];

        foreach ($items as $item) {
            $group->items()->updateOrCreate(
                ['title' => $item['title']],
                array_merge($item, [
                    'subtitle' => null,
                    'url' => null,
                    'badge' => null,
                    'is_active' => true,
                ])
            );
        }

        $group->items()->whereNotIn('title', collect($items)->pluck('title'))->delete();
    }

    private function seedFooter(int $companyId): void
    {
        $columns = [
            [
                'section_key' => 'footer_help',
                'title' => 'Ayuda',
                'items' => [
                    ['title' => 'Mis pedidos', 'url' => '/tienda/mi-cuenta/pedidos'],
                    ['title' => 'Carrito', 'url' => '/tienda/carrito'],
                    ['title' => 'Checkout', 'url' => '/tienda/checkout'],
                ],
            ],
            [
                'section_key' => 'footer_company',
                'title' => 'Empresa',
                'items' => [
                    ['title' => 'Inicio', 'url' => '/tienda'],
                    ['title' => 'Servicios', 'url' => '/tienda#servicios'],
                    ['title' => 'Sucursales', 'url' => '/tienda#sucursales'],
                ],
            ],
            [
                'section_key' => 'footer_categories',
                'title' => 'Categorias',
                'items' => Category::query()->forCompany($companyId)->active()->orderBy('sort_order')->take(4)->get()
                    ->map(fn (Category $category) => ['title' => $category->name, 'url' => '/tienda/catalogo?category='.$category->slug])
                    ->all(),
            ],
            [
                'section_key' => 'footer_brands',
                'title' => 'Marcas',
                'items' => Brand::query()->forCompany($companyId)->active()->orderByDesc('is_featured')->orderBy('sort_order')->take(4)->get()
                    ->map(fn (Brand $brand) => ['title' => $brand->name, 'url' => '/tienda/marcas/'.$brand->slug])
                    ->all(),
            ],
        ];

        foreach ($columns as $index => $column) {
            $group = StorefrontFeatureGroup::updateOrCreate(
                [
                    'company_id' => $companyId,
                    'section_key' => $column['section_key'],
                    'group_type' => 'footer_column',
                ],
                [
                    'title' => $column['title'],
                    'subtitle' => null,
                    'icon' => null,
                    'is_active' => true,
                    'sort_order' => ($index + 1) * 10,
                ]
            );

            foreach ($column['items'] as $itemIndex => $item) {
                $group->items()->updateOrCreate(
                    ['title' => $item['title']],
                    [
                        'subtitle' => null,
                        'description' => null,
                        'icon' => null,
                        'url' => $item['url'],
                        'badge' => null,
                        'is_active' => true,
                        'sort_order' => ($itemIndex + 1) * 10,
                    ]
                );
            }

            $group->items()->whereNotIn('title', collect($column['items'])->pluck('title'))->delete();
        }
    }

    private function seedFloors(int $companyId): void
    {
        $definitions = [
            ['category_slug' => 'phones', 'banner_key' => 'floor_phones_banner', 'title' => 'Linea de servidores', 'source' => 'featured', 'limit' => 6, 'sort' => 10],
            ['category_slug' => 'laptops', 'banner_key' => 'floor_laptops_banner', 'title' => 'Workstations y puestos', 'source' => 'latest', 'limit' => 6, 'sort' => 20],
            ['category_slug' => 'audio', 'banner_key' => 'floor_audio_banner', 'title' => 'Componentes y servicios', 'source' => 'sale', 'limit' => 6, 'sort' => 30],
        ];

        foreach ($definitions as $definition) {
            $category = Category::query()->forCompany($companyId)->where('slug', $definition['category_slug'])->first();
            $banner = StorefrontBanner::query()->forCompany($companyId)->where('section_key', $definition['banner_key'])->first();

            if (! $category) {
                continue;
            }

            StorefrontCategoryFloor::updateOrCreate(
                [
                    'company_id' => $companyId,
                    'category_id' => $category->id,
                ],
                [
                    'banner_id' => $banner?->id,
                    'title_override' => $definition['title'],
                    'product_source' => $definition['source'],
                    'product_limit' => $definition['limit'],
                    'is_active' => true,
                    'sort_order' => $definition['sort'],
                ]
            );
        }
    }
}
