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
                'accent_color' => '#ef4444',
                'accent_color_soft' => '#fee2e2',
                'store_name' => 'Mega Demo Store',
                'store_tagline' => 'Tecnologia, audio y hogar',
                'store_description' => 'Home editable, banners administrables, marcas visibles y experiencia de compra conectada al backend.',
                'topbar_message' => 'Envio express en Lima, boleta/factura y recojo en tienda.',
                'hero_search_placeholder' => 'Busca por nombre, marca o SKU',
                'home_categories_title' => 'Categorias para entrar rapido',
                'home_categories_subtitle' => 'Cards editables para empujar navegacion directa al catalogo.',
                'home_brands_title' => 'Marcas en movimiento',
                'home_brands_subtitle' => 'Carrusel infinito con las marcas destacadas de la tienda.',
                'home_featured_title' => 'Cards comerciales del home',
                'home_featured_subtitle' => 'Edita titulos, copies y destino desde configuracion visual.',
                'topbar_links' => [
                    ['label' => 'Boleta / Factura', 'url' => '/tienda'],
                    ['label' => 'Guia opcional', 'url' => '/tienda/checkout'],
                    ['label' => 'Pago seguro', 'url' => '/tienda/checkout'],
                ],
                'store_policies' => [
                    ['label' => 'Despacho express', 'value' => 'Entrega el mismo dia en zonas seleccionadas.'],
                    ['label' => 'Recojo rapido', 'value' => 'Recoge en sucursal en pocas horas.'],
                    ['label' => 'Pago confiable', 'value' => 'Pasarelas visibles y checkout conectado.'],
                    ['label' => 'Comprobantes', 'value' => 'Boleta, factura y nota de venta interna.'],
                ],
                'social_links' => [
                    ['label' => 'Instagram', 'url' => 'https://instagram.com'],
                    ['label' => 'Facebook', 'url' => 'https://facebook.com'],
                    ['label' => 'TikTok', 'url' => 'https://tiktok.com'],
                ],
                'payment_badges' => [
                    ['label' => 'Visa'],
                    ['label' => 'Mastercard'],
                    ['label' => 'Mercado Pago'],
                    ['label' => 'Yape'],
                ],
                'home_featured_cards' => [
                    ['title' => 'Destacados', 'eyebrow' => 'Curado', 'description' => 'Lo mas fuerte del catalogo para abrir la compra.', 'cta_label' => 'Ver catalogo', 'cta_url' => '/tienda/catalogo', 'product_source' => 'featured'],
                    ['title' => 'Nuevos', 'eyebrow' => 'Nuevo', 'description' => 'Ultimos ingresos visibles desde backend.', 'cta_label' => 'Ver novedades', 'cta_url' => '/tienda/catalogo', 'product_source' => 'latest'],
                    ['title' => 'Ofertas', 'eyebrow' => 'Promo', 'description' => 'Productos con precio rebajado para conversion.', 'cta_label' => 'Ver ofertas', 'cta_url' => '/tienda/ofertas', 'product_source' => 'sale'],
                ],
                'newsletter_title' => 'Recibe ofertas y lanzamientos',
                'newsletter_description' => 'Nuevas marcas, promociones y drops semanales directo en tu correo.',
                'footer_legal' => 'Tienda Demo SAC. Catalogo y precios sujetos a disponibilidad.',
            ]
        );
    }

    private function seedBanners(int $companyId): void
    {
        $banners = [
            [
                'section_key' => 'hero_main',
                'title' => 'Tecnologia para casa, oficina y movilidad',
                'subtitle' => 'Storefront demo',
                'description' => 'Explora smartphones, audio, computo y accesorios con experiencia de compra completa.',
                'image' => 'https://picsum.photos/seed/hero-main/1600/1000',
                'mobile_image' => 'https://picsum.photos/seed/hero-main-mobile/900/1200',
                'cta_label' => 'Comprar ahora',
                'cta_url' => '/tienda/catalogo',
                'badge' => 'Nuevos ingresos',
                'background_style' => 'dark',
                'sort_order' => 10,
            ],
            [
                'section_key' => 'hero_secondary_left',
                'title' => 'Audio y wearables',
                'subtitle' => null,
                'description' => 'Equipos premium para entrenamiento, trabajo y entretenimiento.',
                'image' => 'https://picsum.photos/seed/hero-secondary-left/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/hero-secondary-left-mobile/900/1200',
                'cta_label' => 'Ver audio',
                'cta_url' => '/tienda/catalogo?category=audio',
                'badge' => 'Top category',
                'background_style' => 'dark',
                'sort_order' => 20,
            ],
            [
                'section_key' => 'hero_secondary_right',
                'title' => 'Laptops y tablets',
                'subtitle' => null,
                'description' => 'Modelos listos para estudio, oficina y trabajo creativo.',
                'image' => 'https://picsum.photos/seed/hero-secondary-right/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/hero-secondary-right-mobile/900/1200',
                'cta_label' => 'Ver computo',
                'cta_url' => '/tienda/catalogo?category=laptops',
                'badge' => 'Work setup',
                'background_style' => 'dark',
                'sort_order' => 30,
            ],
            [
                'section_key' => 'hero_side_promo',
                'title' => 'Compra online, recoge rapido o recibe hoy',
                'subtitle' => null,
                'description' => 'La tienda ya queda lista para pruebas reales de home, catalogo, carrito y checkout.',
                'image' => null,
                'mobile_image' => null,
                'cta_label' => 'Ir al checkout',
                'cta_url' => '/tienda/checkout',
                'badge' => 'Retail mode',
                'background_style' => 'light',
                'sort_order' => 40,
            ],
            [
                'section_key' => 'promo_primary',
                'title' => 'Ofertas de temporada',
                'subtitle' => null,
                'description' => 'Descuentos activos en productos seleccionados para probar el bloque comercial.',
                'image' => 'https://picsum.photos/seed/promo-primary/1600/700',
                'mobile_image' => 'https://picsum.photos/seed/promo-primary-mobile/900/1200',
                'cta_label' => 'Ver ofertas',
                'cta_url' => '/tienda/ofertas',
                'badge' => 'Hasta 20% off',
                'background_style' => 'accent',
                'sort_order' => 50,
            ],
            [
                'section_key' => 'promo_secondary',
                'title' => 'Marcas destacadas',
                'subtitle' => null,
                'description' => 'Bloque secundario para reforzar navegacion por marca.',
                'image' => 'https://picsum.photos/seed/promo-secondary/1600/700',
                'mobile_image' => 'https://picsum.photos/seed/promo-secondary-mobile/900/1200',
                'cta_label' => 'Explorar marcas',
                'cta_url' => '/tienda/marcas',
                'badge' => 'Curado',
                'background_style' => 'accent',
                'sort_order' => 60,
            ],
            [
                'section_key' => 'floor_phones_banner',
                'title' => 'Celulares y equipos liberados',
                'subtitle' => null,
                'description' => 'Gamas altas, medias y entrada para poblar el floor comercial.',
                'image' => 'https://picsum.photos/seed/floor-phones/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/floor-phones-mobile/900/1200',
                'cta_label' => 'Ver celulares',
                'cta_url' => '/tienda/catalogo?category=phones',
                'badge' => 'Phones',
                'background_style' => 'dark',
                'sort_order' => 110,
            ],
            [
                'section_key' => 'floor_laptops_banner',
                'title' => 'Laptops para estudio y oficina',
                'subtitle' => null,
                'description' => 'Linea demo para probar grillas densas y fichas con galeria.',
                'image' => 'https://picsum.photos/seed/floor-laptops/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/floor-laptops-mobile/900/1200',
                'cta_label' => 'Ver laptops',
                'cta_url' => '/tienda/catalogo?category=laptops',
                'badge' => 'Computo',
                'background_style' => 'dark',
                'sort_order' => 120,
            ],
            [
                'section_key' => 'floor_audio_banner',
                'title' => 'Audio que si llama la atencion',
                'subtitle' => null,
                'description' => 'Audifonos, parlantes y equipos personales con imagenes visibles.',
                'image' => 'https://picsum.photos/seed/floor-audio/1200/900',
                'mobile_image' => 'https://picsum.photos/seed/floor-audio-mobile/900/1200',
                'cta_label' => 'Ver audio',
                'cta_url' => '/tienda/catalogo?category=audio',
                'badge' => 'Audio',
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
                'title' => 'Beneficios',
                'subtitle' => 'Compra confiable',
                'icon' => null,
                'is_active' => true,
                'sort_order' => 10,
            ]
        );

        $items = [
            ['title' => 'Envio y recojo', 'description' => 'Elige despacho o retiro en sucursal.', 'icon' => 'truck', 'sort_order' => 10],
            ['title' => 'Pago seguro', 'description' => 'Pasarelas visibles y flujo conectado.', 'icon' => 'shield', 'sort_order' => 20],
            ['title' => 'Tarjetas y billeteras', 'description' => 'Checkout listo para pruebas de conversion.', 'icon' => 'card', 'sort_order' => 30],
            ['title' => 'Boleta y factura', 'description' => 'Listo para venta interna y comprobantes.', 'icon' => 'clock', 'sort_order' => 40],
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
                    ['title' => 'Centro de ayuda', 'url' => '/tienda'],
                    ['title' => 'Seguimiento de pedido', 'url' => '/tienda/carrito'],
                    ['title' => 'Comprobantes', 'url' => '/tienda/checkout'],
                ],
            ],
            [
                'section_key' => 'footer_company',
                'title' => 'Empresa',
                'items' => [
                    ['title' => 'Nosotros', 'url' => '/tienda'],
                    ['title' => 'Tiendas y sucursales', 'url' => '/tienda'],
                    ['title' => 'Contacto comercial', 'url' => '/tienda'],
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
            ['category_slug' => 'phones', 'banner_key' => 'floor_phones_banner', 'title' => 'Celulares listos para vender', 'source' => 'featured', 'limit' => 6, 'sort' => 10],
            ['category_slug' => 'laptops', 'banner_key' => 'floor_laptops_banner', 'title' => 'Computo para oficina y setup', 'source' => 'latest', 'limit' => 6, 'sort' => 20],
            ['category_slug' => 'audio', 'banner_key' => 'floor_audio_banner', 'title' => 'Audio personal y parlantes', 'source' => 'sale', 'limit' => 6, 'sort' => 30],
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
