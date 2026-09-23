<?php

namespace App\Services;

use App\Models\Company;
use App\Models\StorefrontSetting;
use App\Models\User;
use App\Support\CompanyContext;
use App\Support\StorefrontTemplateCatalog;
use Illuminate\Validation\ValidationException;

class StorefrontSettingService
{
    public function forUser(User $user): StorefrontSetting
    {
        $companyId = $this->companyIdFor($user);

        return StorefrontSetting::query()->firstOrCreate(
            ['company_id' => $companyId],
            [
                'template_key' => StorefrontTemplateCatalog::DEFAULT,
                'accent_color' => '#0f172a',
                'accent_color_soft' => '#f97316',
                'store_name' => 'Tienda Demo',
                'store_tagline' => 'Retail moderno',
                'store_description' => 'Catalogo editable, home comercial y compra conectada al backend.',
                'topbar_message' => 'Compra online con despacho, recojo y facturacion.',
                'hero_search_placeholder' => 'Busca por nombre, marca o SKU',
                'home_categories_title' => 'Categorias destacadas',
                'home_categories_subtitle' => 'Accesos rapidos para entrar al catalogo.',
                'home_brands_title' => 'Explora por marca',
                'home_brands_subtitle' => 'Carrusel continuo con las marcas visibles de la tienda.',
                'home_featured_title' => 'Cards comerciales del home',
                'home_featured_subtitle' => 'Estas tarjetas se pueden editar desde el backend.',
                'topbar_links' => [
                    ['label' => 'Seguimiento', 'url' => '/tienda/checkout'],
                    ['label' => 'Boleta / Factura', 'url' => '/tienda/checkout'],
                ],
                'store_policies' => [
                    ['label' => 'Pago seguro', 'value' => 'Pasarelas activas'],
                    ['label' => 'Recojo', 'value' => 'En sucursal seleccionada'],
                ],
                'social_links' => [],
                'payment_badges' => [
                    ['label' => 'Mercado Pago'],
                    ['label' => 'Culqi'],
                    ['label' => 'Izipay'],
                ],
                'home_featured_cards' => [
                    ['title' => 'Destacados', 'eyebrow' => 'Curado', 'description' => 'Productos priorizados para conversion.', 'cta_label' => 'Ver catalogo', 'cta_url' => '/tienda/catalogo', 'product_source' => 'featured'],
                    ['title' => 'Nuevos', 'eyebrow' => 'Novedades', 'description' => 'Ultimos ingresos publicados en tienda.', 'cta_label' => 'Ver novedades', 'cta_url' => '/tienda/catalogo', 'product_source' => 'latest'],
                    ['title' => 'Ofertas', 'eyebrow' => 'Promos', 'description' => 'Productos con precio rebajado visibles en home.', 'cta_label' => 'Ver ofertas', 'cta_url' => '/tienda/ofertas', 'product_source' => 'sale'],
                ],
                'newsletter_title' => 'Recibe novedades y campanas',
                'newsletter_description' => 'Promociones, nuevos productos y beneficios de compra.',
                'footer_legal' => 'Todos los derechos reservados.',
            ]
        );
    }

    public function upsert(array $data, User $user): StorefrontSetting
    {
        $companyId = $this->companyIdFor($user, isset($data['company_id']) ? (int) $data['company_id'] : null);

        if (array_key_exists('template_key', $data)) {
            $data['template_key'] = StorefrontTemplateCatalog::normalize($data['template_key']);
        }

        $setting = StorefrontSetting::query()->firstOrNew(['company_id' => $companyId]);
        $setting->fill($data);
        $setting->company_id = $companyId;
        $setting->save();

        return $setting->fresh();
    }

    private function companyIdFor(User $user, ?int $requested = null): int
    {
        $companyId = CompanyContext::resolveCompanyId($user, $requested);

        if ($companyId) {
            return $companyId;
        }

        $company = Company::query()->active()->orderBy('id')->first()
            ?? Company::query()->orderBy('id')->first();

        if (! $company) {
            throw ValidationException::withMessages([
                'company_id' => 'No hay una empresa activa para la configuracion de la tienda.',
            ]);
        }

        return $company->id;
    }
}
