<?php

namespace App\Http\Controllers\Web\Concerns;

use App\Models\Brand;
use App\Models\Branch;
use App\Models\Category;
use App\Models\Company;
use App\Models\CompanyPaymentGateway;
use App\Models\Product;
use App\Models\StorefrontBanner;
use App\Models\StorefrontCategoryFloor;
use App\Models\StorefrontFeatureGroup;
use App\Models\StorefrontSetting;
use App\Support\StorefrontTemplateCatalog;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

trait BuildsStorefrontProps
{
    protected function baseStorefrontProps(?Company $company): array
    {
        return [
            'store' => $this->mapStore($company),
            'navigationCategories' => $this->navigationCategories($company),
            'quickCategories' => $this->quickCategories($company),
            'heroBanners' => $this->banners($company, ['hero_main', 'hero_secondary_left', 'hero_secondary_right', 'hero_side_promo']),
            'promoBanners' => $this->banners($company, [
                'promo_primary',
                'promo_secondary',
                'promo_rail_1',
                'promo_rail_2',
                'promo_rail_3',
                'promo_rail_4',
                'hero_side_promo',
            ]),
            'featuredBrands' => Brand::query()->forCompany($company?->id)->active()->featured()->orderBy('sort_order')->take(12)->get()->map(fn (Brand $brand) => $this->mapBrand($brand))->values()->all(),
            'categoryFloors' => $this->categoryFloors($company),
            'benefitItems' => $this->benefitItems($company),
            'footerColumns' => $this->footerColumns($company),
            'paymentGateways' => $this->paymentGateways($company),
            'settings' => $this->settings($company),
            'branches' => $this->branches($company),
        ];
    }

    protected function resolveStorefrontCompany(): ?Company
    {
        return Company::query()->active()->orderBy('id')->first()
            ?? Company::query()->orderBy('id')->first();
    }

    protected function storefrontFilters(Request $request): array
    {
        return [
            'search' => trim((string) $request->string('search')),
            'category' => trim((string) $request->string('category')),
            'brand' => trim((string) $request->string('brand')),
        ];
    }

    protected function storefrontProductsQuery(?int $companyId): Builder
    {
        return Product::query()
            ->forCompany($companyId)
            ->active()
            ->published()
            ->with(['category.children', 'brandEntity', 'images', 'productStocks']);
    }

    protected function mapStore(?Company $company): array
    {
        return [
            'name' => $company?->name ?? 'Tienda Virtual',
            'legal_name' => $company?->legal_name,
            'city' => $company?->city,
            'phone' => $company?->phone,
            'email' => $company?->email,
            'logo' => $company?->logo ? asset('storage/'.$company->logo) : null,
        ];
    }

    protected function mapStorefrontProduct(Product $product, bool $includeDescription = false): array
    {
        $image = $product->images->sortBy('sort_order')->firstWhere('is_main', true) ?? $product->images->sortBy('sort_order')->first();
        $stock = $product->productStocks->sum(fn ($item) => max(0, (int) $item->stock - (int) $item->reserved_stock));

        return [
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'sku' => $product->sku,
            'brand' => $product->brand,
            'brand_entity' => $product->brandEntity ? [
                'id' => $product->brandEntity->id,
                'name' => $product->brandEntity->name,
                'slug' => $product->brandEntity->slug,
                'logo' => $this->storefrontImageUrl($product->brandEntity->logo),
            ] : null,
            'short_description' => $product->short_description,
            'description' => $includeDescription ? $product->description : null,
            'price' => (float) $product->price,
            'sale_price' => $product->sale_price !== null ? (float) $product->sale_price : null,
            'featured' => $product->featured,
            'requires_shipping' => $product->requires_shipping,
            'track_stock' => $product->track_stock,
            'stock' => $stock,
            'category' => $product->category ? [
                'id' => $product->category->id,
                'name' => $product->category->name,
                'slug' => $product->category->slug,
            ] : null,
            'image' => $image ? $this->storefrontImageUrl($image->image_path) : null,
            'gallery' => $product->images->sortBy('sort_order')->map(fn ($item) => [
                'id' => $item->id,
                'url' => $this->storefrontImageUrl($item->image_path),
                'alt_text' => $item->alt_text ?: $product->name,
                'is_main' => (bool) $item->is_main,
            ])->values(),
        ];
    }

    protected function mapProduct(Product $product, bool $includeDescription = false): array
    {
        return $this->mapStorefrontProduct($product, $includeDescription);
    }

    protected function mapStorefrontBrand(Brand $brand): array
    {
        return [
            'id' => $brand->id,
            'name' => $brand->name,
            'slug' => $brand->slug,
            'description' => $brand->description,
            'logo' => $this->storefrontImageUrl($brand->logo),
            'cover_image' => $this->storefrontImageUrl($brand->cover_image),
        ];
    }

    protected function mapBrand(Brand $brand): array
    {
        return $this->mapStorefrontBrand($brand);
    }

    protected function storefrontImageUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        return asset('storage/'.$path);
    }

    protected function imageUrl(?string $path): ?string
    {
        return $this->storefrontImageUrl($path);
    }

    protected function branches(?Company $company): array
    {
        return Branch::query()
            ->forCompany($company?->id)
            ->active()
            ->orderByDesc('is_main')
            ->orderBy('name')
            ->get(['id', 'name', 'address'])
            ->map(fn ($branch) => [
                'id' => $branch->id,
                'name' => $branch->name,
                'address' => $branch->address,
            ])->values()->all();
    }

    protected function navigationCategories(?Company $company): array
    {
        return Category::query()
            ->forCompany($company?->id)
            ->active()
            ->whereNull('parent_id')
            ->with(['children' => fn ($query) => $query->active()->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->take(10)
            ->get()
            ->map(fn (Category $item) => [
                'id' => $item->id,
                'name' => $item->name,
                'slug' => $item->slug,
                'description' => $item->description,
                'products_count' => $item->products()->active()->published()->count(),
                'image' => $this->storefrontImageUrl($item->image),
                'children' => $item->children->map(fn (Category $child) => [
                    'id' => $child->id,
                    'name' => $child->name,
                    'slug' => $child->slug,
                ])->values(),
            ])->values()->all();
    }

    protected function quickCategories(?Company $company): array
    {
        return collect($this->navigationCategories($company))->take(8)->all();
    }

    protected function banners(?Company $company, array $sectionKeys): array
    {
        return StorefrontBanner::query()
            ->forCompany($company?->id)
            ->active()
            ->currentlyVisible()
            ->whereIn('section_key', $sectionKeys)
            ->orderBy('sort_order')
            ->get()
            ->map(fn (StorefrontBanner $banner) => [
                'id' => $banner->id,
                'section_key' => $banner->section_key,
                'title' => $banner->title,
                'subtitle' => $banner->subtitle,
                'description' => $banner->description,
                'image' => $this->storefrontImageUrl($banner->image),
                'mobile_image' => $this->storefrontImageUrl($banner->mobile_image),
                'cta_label' => $banner->cta_label,
                'cta_url' => $banner->cta_url,
                'badge' => $banner->badge,
                'background_style' => $banner->background_style,
            ])->values()->all();
    }

    protected function categoryFloors(?Company $company): array
    {
        $floors = StorefrontCategoryFloor::query()
            ->forCompany($company?->id)
            ->active()
            ->with(['category.children', 'banner'])
            ->orderBy('sort_order')
            ->take(5)
            ->get();

        if ($floors->isEmpty()) {
            $floors = Category::query()
                ->forCompany($company?->id)
                ->active()
                ->whereNull('parent_id')
                ->with('children')
                ->orderBy('sort_order')
                ->take(3)
                ->get()
                ->map(function (Category $category) use ($company) {
                    $floor = new StorefrontCategoryFloor([
                        'company_id' => $company?->id,
                        'category_id' => $category->id,
                        'title_override' => null,
                        'product_source' => 'featured',
                        'product_limit' => 6,
                        'is_active' => true,
                        'sort_order' => 0,
                    ]);
                    $floor->setRelation('category', $category);
                    $floor->setRelation('banner', null);

                    return $floor;
                });
        }

        return $floors
            ->map(function (StorefrontCategoryFloor $floor) use ($company) {
                $query = $this->storefrontProductsQuery($company?->id)->where('category_id', $floor->category_id);

                if ($floor->product_source === 'sale') {
                    $query->whereNotNull('sale_price');
                } elseif ($floor->product_source === 'latest') {
                    $query->latest('id');
                } else {
                    $query->featured()->latest('id');
                }

                return [
                    'id' => $floor->id,
                    'title' => $floor->title_override ?: $floor->category?->name,
                    'product_source' => $floor->product_source,
                    'category' => [
                        'id' => $floor->category?->id,
                        'name' => $floor->category?->name,
                        'slug' => $floor->category?->slug,
                        'description' => $floor->category?->description,
                        'products_count' => $floor->category?->products()->active()->published()->count() ?? 0,
                        'image' => $this->storefrontImageUrl($floor->category?->image),
                        'children' => $floor->category?->children->map(fn (Category $child) => [
                            'id' => $child->id,
                            'name' => $child->name,
                            'slug' => $child->slug,
                        ])->values() ?? [],
                    ],
                    'banner' => $floor->banner ? [
                        'id' => $floor->banner->id,
                        'section_key' => $floor->banner->section_key,
                        'title' => $floor->banner->title,
                        'subtitle' => $floor->banner->subtitle,
                        'description' => $floor->banner->description,
                        'image' => $this->storefrontImageUrl($floor->banner->image),
                        'mobile_image' => $this->storefrontImageUrl($floor->banner->mobile_image),
                        'cta_label' => $floor->banner->cta_label,
                        'cta_url' => $floor->banner->cta_url,
                        'badge' => $floor->banner->badge,
                        'background_style' => $floor->banner->background_style,
                    ] : null,
                    'products' => $query->take((int) $floor->product_limit)->get()->map(fn (Product $item) => $this->mapStorefrontProduct($item))->values(),
                ];
            })->values()->all();
    }

    protected function benefitItems(?Company $company): array
    {
        return StorefrontFeatureGroup::query()
            ->forCompany($company?->id)
            ->active()
            ->where('group_type', 'benefits')
            ->with(['items' => fn ($query) => $query->where('is_active', true)->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get()
            ->flatMap(fn (StorefrontFeatureGroup $group) => $group->items->map(fn ($item) => [
                'id' => $item->id,
                'title' => $item->title,
                'subtitle' => $item->subtitle,
                'description' => $item->description,
                'icon' => $item->icon,
                'url' => $item->url,
                'badge' => $item->badge,
            ]))
            ->values()
            ->all();
    }

    protected function footerColumns(?Company $company): array
    {
        return StorefrontFeatureGroup::query()
            ->forCompany($company?->id)
            ->active()
            ->where('group_type', 'footer_column')
            ->with(['items' => fn ($query) => $query->where('is_active', true)->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get()
            ->map(fn (StorefrontFeatureGroup $group) => [
                'id' => $group->id,
                'section_key' => $group->section_key,
                'title' => $group->title,
                'subtitle' => $group->subtitle,
                'items' => $group->items->map(fn ($item) => [
                    'id' => $item->id,
                    'title' => $item->title,
                    'subtitle' => $item->subtitle,
                    'description' => $item->description,
                    'icon' => $item->icon,
                    'url' => $item->url,
                    'badge' => $item->badge,
                ])->values(),
            ])
            ->values()
            ->all();
    }

    protected function settings(?Company $company): array
    {
        $setting = StorefrontSetting::query()->forCompany($company?->id)->first();

        return [
            'template_key' => StorefrontTemplateCatalog::normalize($setting?->template_key),
            'accent_color' => $setting?->accent_color ?: '#dc2626',
            'accent_color_soft' => $setting?->accent_color_soft ?: '#f97316',
            'store_name' => $setting?->store_name ?: $company?->name ?: 'Tienda Virtual',
            'store_tagline' => $setting?->store_tagline ?: 'Compra online',
            'store_description' => $setting?->store_description ?: 'Catalogo conectado, carrito por sesion y checkout integrado.',
            'topbar_message' => $setting?->topbar_message ?: '',
            'hero_search_placeholder' => $setting?->hero_search_placeholder ?: 'Busca por nombre, marca o SKU',
            'home_categories_title' => $setting?->home_categories_title ?: 'Categorias destacadas',
            'home_categories_subtitle' => $setting?->home_categories_subtitle ?: 'Explora por categoria',
            'home_brands_title' => $setting?->home_brands_title ?: 'Explora por marca',
            'home_brands_subtitle' => $setting?->home_brands_subtitle ?: 'Marcas visibles de la tienda',
            'home_featured_title' => $setting?->home_featured_title ?: 'Destacados',
            'home_featured_subtitle' => $setting?->home_featured_subtitle ?: 'Selecciones del catalogo',
            'topbar_links' => $setting?->topbar_links ?? [],
            'store_policies' => $setting?->store_policies ?? [],
            'social_links' => $setting?->social_links ?? [],
            'payment_badges' => $setting?->payment_badges ?? [],
            'home_featured_cards' => $setting?->home_featured_cards ?? [],
            'newsletter_title' => $setting?->newsletter_title ?: '',
            'newsletter_description' => $setting?->newsletter_description ?: '',
            'footer_legal' => $setting?->footer_legal ?: 'Todos los derechos reservados.',
        ];
    }

    protected function paymentGateways(?Company $company): array
    {
        return CompanyPaymentGateway::query()
            ->forCompany($company?->id)
            ->enabled()
            ->with('paymentGateway')
            ->orderByDesc('is_default')
            ->latest('id')
            ->get()
            ->filter(fn (CompanyPaymentGateway $gateway) => $gateway->paymentGateway?->is_active)
            ->take(1)
            ->map(fn (CompanyPaymentGateway $gateway) => [
                'code' => $gateway->paymentGateway?->code,
                'name' => $gateway->paymentGateway?->name,
                'description' => $gateway->paymentGateway?->description,
            ])
            ->filter(fn (array $gateway) => filled($gateway['code']) && filled($gateway['name']))
            ->values()
            ->all();
    }
}
