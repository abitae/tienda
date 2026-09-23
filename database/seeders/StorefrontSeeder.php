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
                'store_name' => 'Open9 Motos',
                'store_tagline' => 'Motos, repuestos y taller',
                'store_description' => 'Tienda de motos con financiamiento, SOAT, test ride, repuestos originales y servicio de taller.',
                'topbar_message' => 'Financiamiento flexible · SOAT incluido en selected modelos · Test ride en sucursales.',
                'hero_search_placeholder' => 'Busca moto, marca o SKU',
                'home_categories_title' => 'Compra por linea',
                'home_categories_subtitle' => 'Urbanas, deportivas, trabajo y accesorios.',
                'home_brands_title' => 'Marcas de confianza',
                'home_brands_subtitle' => 'Fabricantes y lineas disponibles en tienda.',
                'home_featured_title' => 'Motos destacadas',
                'home_featured_subtitle' => 'Seleccion comercial lista para vender.',
                'topbar_links' => [
                    ['label' => 'Sucursales', 'url' => '/tienda#sucursales'],
                    ['label' => 'Ofertas', 'url' => '/tienda/ofertas'],
                    ['label' => 'Mi cuenta', 'url' => '/tienda/mi-cuenta'],
                ],
                'store_policies' => [
                    ['label' => 'Financiamiento', 'value' => 'Cuotas y planes segun evaluacion.'],
                    ['label' => 'SOAT y tramite', 'value' => 'Asesoría para documentacion inicial.'],
                    ['label' => 'Garantia taller', 'value' => 'Servicio autorizado y mantenimiento.'],
                    ['label' => 'Repuestos', 'value' => 'Piezas originales y accesorios.'],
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
                    ['title' => 'Catalogo', 'eyebrow' => 'Motos', 'description' => 'Modelos listos para cotizar y comprar.', 'cta_label' => 'Ver catalogo', 'cta_url' => '/tienda/catalogo', 'product_source' => 'featured'],
                    ['title' => 'Ofertas', 'eyebrow' => 'Promo', 'description' => 'Descuentos y bonos de taller.', 'cta_label' => 'Ver ofertas', 'cta_url' => '/tienda/ofertas', 'product_source' => 'sale'],
                    ['title' => 'Marcas', 'eyebrow' => 'Lineas', 'description' => 'Explora por fabricante.', 'cta_label' => 'Ver marcas', 'cta_url' => '/tienda/marcas', 'product_source' => 'latest'],
                ],
                'newsletter_title' => 'Lanzamientos, test rides y cuotas',
                'newsletter_description' => 'Recibe ofertas de motos, SOAT y promociones de taller.',
                'footer_legal' => 'Open9 Motos. Precios, stock y financiamiento sujetos a disponibilidad y evaluacion.',
            ]
        );
    }

    private function seedBanners(int $companyId): void
    {
        $banners = [
            [
                'section_key' => 'hero_main',
                'title' => 'Tu proxima moto te espera',
                'subtitle' => 'Open9 Motos',
                'description' => 'Urbanas, deportivas y de trabajo con financiamiento y test ride.',
                'image' => 'https://picsum.photos/seed/moto-hero-main/1600/1000',
                'mobile_image' => 'https://picsum.photos/seed/moto-hero-main-m/900/1200',
                'cta_label' => 'Ver catalogo',
                'cta_url' => '/tienda/catalogo',
                'badge' => 'Nueva temporada',
                'background_style' => 'dark',
                'sort_order' => 10,
            ],
            [
                'section_key' => 'hero_secondary_left',
                'title' => 'Urbanas y scooters',
                'subtitle' => null,
                'description' => 'Movilidad diaria con bajo consumo y facil manejo.',
                'image' => 'https://picsum.photos/seed/moto-hero-left/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/moto-hero-left-m/900/1200',
                'cta_label' => 'Explorar',
                'cta_url' => '/tienda/catalogo',
                'badge' => 'Ciudad',
                'background_style' => 'dark',
                'sort_order' => 20,
            ],
            [
                'section_key' => 'hero_secondary_right',
                'title' => 'Deportivas y adventure',
                'subtitle' => null,
                'description' => 'Potencia y estilo para ruta y fin de semana.',
                'image' => 'https://picsum.photos/seed/moto-hero-right/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/moto-hero-right-m/900/1200',
                'cta_label' => 'Ver modelos',
                'cta_url' => '/tienda/catalogo',
                'badge' => 'Performance',
                'background_style' => 'dark',
                'sort_order' => 30,
            ],
            [
                'section_key' => 'hero_side_promo',
                'title' => 'Agenda tu test ride',
                'subtitle' => null,
                'description' => 'Prueba en sucursal y cotiza financiamiento el mismo dia.',
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Ver sucursales',
                'cta_url' => '/tienda#sucursales',
                'badge' => 'Test ride',
                'background_style' => 'light',
                'sort_order' => 40,
            ],
            [
                'section_key' => 'promo_primary',
                'title' => 'Campana de cuotas',
                'subtitle' => null,
                'description' => 'Planes de financiamiento y bonos de taller en modelos seleccionados.',
                'image' => 'https://picsum.photos/seed/moto-promo-primary/1600/700',
                'mobile_image' => 'https://picsum.photos/seed/moto-promo-primary-m/900/1200',
                'cta_label' => 'Ver ofertas',
                'cta_url' => '/tienda/ofertas',
                'badge' => 'Financiamiento',
                'background_style' => 'accent',
                'sort_order' => 50,
            ],
            [
                'section_key' => 'promo_secondary',
                'title' => 'Marcas oficiales',
                'subtitle' => null,
                'description' => 'Explora lineas destacadas y accesorios homologados.',
                'image' => 'https://picsum.photos/seed/moto-promo-secondary/1600/700',
                'mobile_image' => 'https://picsum.photos/seed/moto-promo-secondary-m/900/1200',
                'cta_label' => 'Ver marcas',
                'cta_url' => '/tienda/marcas',
                'badge' => 'Marcas',
                'background_style' => 'accent',
                'sort_order' => 60,
            ],
            [
                'section_key' => 'promo_rail_1',
                'title' => 'Financiamiento 0%',
                'subtitle' => null,
                'description' => null,
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Cotizar',
                'cta_url' => '/tienda/ofertas',
                'badge' => 'Oferta',
                'background_style' => 'accent',
                'sort_order' => 71,
            ],
            [
                'section_key' => 'promo_rail_2',
                'title' => 'SOAT incluido',
                'subtitle' => null,
                'description' => null,
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Ver mas',
                'cta_url' => '/tienda/catalogo',
                'badge' => 'Tramite',
                'background_style' => 'accent',
                'sort_order' => 72,
            ],
            [
                'section_key' => 'promo_rail_3',
                'title' => 'Taller autorizado',
                'subtitle' => null,
                'description' => null,
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Servicios',
                'cta_url' => '/tienda#sucursales',
                'badge' => 'Mantenimiento',
                'background_style' => 'accent',
                'sort_order' => 73,
            ],
            [
                'section_key' => 'promo_rail_4',
                'title' => 'Repuestos originales',
                'subtitle' => null,
                'description' => null,
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Catalogo',
                'cta_url' => '/tienda/catalogo',
                'badge' => 'Piezas',
                'background_style' => 'accent',
                'sort_order' => 74,
            ],
            [
                'section_key' => 'floor_phones_banner',
                'title' => 'Linea destacada',
                'subtitle' => null,
                'description' => 'Floor comercial reutilizando categorias existentes del catalogo.',
                'image' => 'https://picsum.photos/seed/moto-floor-1/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/moto-floor-1-m/900/1200',
                'cta_label' => 'Ver categoria',
                'cta_url' => '/tienda/catalogo?category=phones',
                'badge' => 'Floor',
                'background_style' => 'dark',
                'sort_order' => 110,
            ],
            [
                'section_key' => 'floor_laptops_banner',
                'title' => 'Accesorios y equipo',
                'subtitle' => null,
                'description' => 'Complementos visibles desde el home Megastore.',
                'image' => 'https://picsum.photos/seed/moto-floor-2/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/moto-floor-2-m/900/1200',
                'cta_label' => 'Ver mas',
                'cta_url' => '/tienda/catalogo?category=laptops',
                'badge' => 'Floor',
                'background_style' => 'dark',
                'sort_order' => 120,
            ],
            [
                'section_key' => 'floor_audio_banner',
                'title' => 'Repuestos y extras',
                'subtitle' => null,
                'description' => 'Bloque de floor con productos del catalogo actual.',
                'image' => 'https://picsum.photos/seed/moto-floor-3/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/moto-floor-3-m/900/1200',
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
                'title' => 'Por que Open9 Motos',
                'subtitle' => 'Compra con respaldo',
                'icon' => null,
                'is_active' => true,
                'sort_order' => 10,
            ]
        );

        $items = [
            ['title' => 'Envio a domicilio', 'description' => 'Despacho coordinado o recojo en sucursal.', 'icon' => 'truck', 'sort_order' => 10],
            ['title' => 'Financiamiento', 'description' => 'Planes y cuotas segun evaluacion.', 'icon' => 'card', 'sort_order' => 20],
            ['title' => 'Garantia de taller', 'description' => 'Mantenimiento y servicio autorizado.', 'icon' => 'shield', 'sort_order' => 30],
            ['title' => 'Repuestos originales', 'description' => 'Piezas y accesorios homologados.', 'icon' => 'wrench', 'sort_order' => 40],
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
                    ['title' => 'Sucursales', 'url' => '/tienda#sucursales'],
                    ['title' => 'Ofertas', 'url' => '/tienda/ofertas'],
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
        }
    }

    private function seedFloors(int $companyId): void
    {
        $definitions = [
            ['category_slug' => 'phones', 'banner_key' => 'floor_phones_banner', 'title' => 'Linea destacada', 'source' => 'featured', 'limit' => 6, 'sort' => 10],
            ['category_slug' => 'laptops', 'banner_key' => 'floor_laptops_banner', 'title' => 'Accesorios y equipo', 'source' => 'latest', 'limit' => 6, 'sort' => 20],
            ['category_slug' => 'audio', 'banner_key' => 'floor_audio_banner', 'title' => 'Repuestos y extras', 'source' => 'sale', 'limit' => 6, 'sort' => 30],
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
