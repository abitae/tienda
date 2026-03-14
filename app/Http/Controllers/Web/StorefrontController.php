<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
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
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function home(Request $request): Response
    {
        $company = $this->resolveCompany();

        return Inertia::render('storefront/home', array_merge(
            $this->baseStorefrontProps($company),
            [
                'filters' => $this->filters($request),
                'featuredProducts' => $this->productsQuery($company?->id)->featured()->take(8)->get()->map(fn (Product $item) => $this->mapProduct($item))->values(),
                'latestProducts' => $this->productsQuery($company?->id)->latest('id')->take(8)->get()->map(fn (Product $item) => $this->mapProduct($item))->values(),
                'saleProducts' => $this->productsQuery($company?->id)->whereNotNull('sale_price')->latest('id')->take(8)->get()->map(fn (Product $item) => $this->mapProduct($item))->values(),
            ]
        ));
    }

    public function catalog(Request $request): Response
    {
        $company = $this->resolveCompany();
        $query = $this->productsQuery($company?->id);
        $search = trim((string) $request->string('search'));
        $category = trim((string) $request->string('category'));
        $brand = trim((string) $request->string('brand'));

        if ($search !== '') {
            $query->whereSearch($search);
        }

        if ($category !== '') {
            $query->whereHas('category', fn (Builder $builder) => $builder->where('slug', $category));
        }

        if ($brand !== '') {
            $query->whereHas('brandEntity', fn (Builder $builder) => $builder->where('slug', $brand));
        }

        $products = $query->paginate(18)->withQueryString();

        return Inertia::render('storefront/catalog', array_merge(
            $this->baseStorefrontProps($company),
            [
                'filters' => $this->filters($request),
                'products' => $products->getCollection()->map(fn (Product $item) => $this->mapProduct($item))->values(),
                'pagination' => [
                    'current_page' => $products->currentPage(),
                    'last_page' => $products->lastPage(),
                    'total' => $products->total(),
                ],
            ]
        ));
    }

    public function offers(Request $request): Response
    {
        $request->merge(['search' => $request->string('search')->toString()]);
        $company = $this->resolveCompany();
        $products = $this->productsQuery($company?->id)
            ->whereNotNull('sale_price')
            ->latest('id')
            ->paginate(18)
            ->withQueryString();

        return Inertia::render('storefront/catalog', array_merge(
            $this->baseStorefrontProps($company),
            [
                'filters' => array_merge($this->filters($request), ['offers_only' => true]),
                'products' => $products->getCollection()->map(fn (Product $item) => $this->mapProduct($item))->values(),
                'pagination' => [
                    'current_page' => $products->currentPage(),
                    'last_page' => $products->lastPage(),
                    'total' => $products->total(),
                ],
            ]
        ));
    }

    public function brands(): Response
    {
        $company = $this->resolveCompany();

        return Inertia::render('storefront/brands/index', array_merge(
            $this->baseStorefrontProps($company),
            [
                'brands' => Brand::query()
                    ->forCompany($company?->id)
                    ->active()
                    ->orderByDesc('is_featured')
                    ->orderBy('sort_order')
                    ->orderBy('name')
                    ->get()
                    ->map(fn (Brand $brand) => $this->mapBrand($brand))
                    ->values(),
            ]
        ));
    }

    public function brand(string $slug): Response
    {
        $company = $this->resolveCompany();
        $brand = Brand::query()->forCompany($company?->id)->active()->where('slug', $slug)->firstOrFail();
        $products = $this->productsQuery($company?->id)
            ->where('brand_id', $brand->id)
            ->paginate(18)
            ->withQueryString();

        return Inertia::render('storefront/brands/show', array_merge(
            $this->baseStorefrontProps($company),
            [
                'brand' => $this->mapBrand($brand),
                'products' => $products->getCollection()->map(fn (Product $item) => $this->mapProduct($item))->values(),
                'pagination' => [
                    'current_page' => $products->currentPage(),
                    'last_page' => $products->lastPage(),
                    'total' => $products->total(),
                ],
            ]
        ));
    }

    public function product(string $slug): Response
    {
        $company = $this->resolveCompany();
        $product = $this->productsQuery($company?->id)
            ->where('slug', $slug)
            ->firstOrFail();

        $related = $this->productsQuery($company?->id)
            ->when($product->category_id, fn (Builder $query) => $query->where('category_id', $product->category_id))
            ->whereKeyNot($product->id)
            ->take(8)
            ->get();

        return Inertia::render('storefront/product', array_merge(
            $this->baseStorefrontProps($company),
            [
                'product' => $this->mapProduct($product, true),
                'relatedProducts' => $related->map(fn (Product $item) => $this->mapProduct($item))->values(),
            ]
        ));
    }

    public function cart(): Response
    {
        $company = $this->resolveCompany();

        return Inertia::render('storefront/cart', array_merge(
            $this->baseStorefrontProps($company),
            [
                'recommendedProducts' => $this->productsQuery($company?->id)->featured()->take(4)->get()->map(fn (Product $item) => $this->mapProduct($item))->values(),
            ]
        ));
    }

    public function checkout(): Response
    {
        $company = $this->resolveCompany();

        return Inertia::render('storefront/checkout', array_merge(
            $this->baseStorefrontProps($company),
            [
                'shippingOptions' => [
                    ['id' => 'express', 'name' => 'Despacho express', 'price' => 19.90, 'eta' => 'Hoy 6pm - 9pm'],
                    ['id' => 'regular', 'name' => 'Entrega programada', 'price' => 9.90, 'eta' => '24 a 48 horas'],
                    ['id' => 'pickup', 'name' => 'Recojo en tienda', 'price' => 0, 'eta' => 'Disponible en 2 horas'],
                ],
            ]
        ));
    }

    private function baseStorefrontProps(?Company $company): array
    {
        return [
            'store' => $this->mapStore($company),
            'navigationCategories' => $this->navigationCategories($company),
            'quickCategories' => $this->quickCategories($company),
            'heroBanners' => $this->banners($company, ['hero_main', 'hero_secondary_left', 'hero_secondary_right', 'hero_side_promo']),
            'promoBanners' => $this->banners($company, ['promo_primary', 'promo_secondary']),
            'featuredBrands' => Brand::query()->forCompany($company?->id)->active()->featured()->orderBy('sort_order')->take(12)->get()->map(fn (Brand $brand) => $this->mapBrand($brand))->values()->all(),
            'categoryFloors' => $this->categoryFloors($company),
            'benefitItems' => $this->benefitItems($company),
            'footerColumns' => $this->footerColumns($company),
            'paymentGateways' => $this->paymentGateways($company),
            'settings' => $this->settings($company),
            'branches' => $this->branches($company),
        ];
    }

    private function resolveCompany(): ?Company
    {
        return Company::query()->active()->orderBy('id')->first()
            ?? Company::query()->orderBy('id')->first();
    }

    private function filters(Request $request): array
    {
        return [
            'search' => trim((string) $request->string('search')),
            'category' => trim((string) $request->string('category')),
            'brand' => trim((string) $request->string('brand')),
        ];
    }

    private function productsQuery(?int $companyId): Builder
    {
        return Product::query()
            ->forCompany($companyId)
            ->active()
            ->published()
            ->with(['category.children', 'brandEntity', 'images', 'productStocks']);
    }

    private function mapStore(?Company $company): array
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

    private function mapProduct(Product $product, bool $includeDescription = false): array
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
                'logo' => $this->imageUrl($product->brandEntity->logo),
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
            'image' => $image ? $this->imageUrl($image->image_path) : null,
            'gallery' => $product->images->sortBy('sort_order')->map(fn ($item) => [
                'id' => $item->id,
                'url' => $this->imageUrl($item->image_path),
                'alt_text' => $item->alt_text ?: $product->name,
                'is_main' => (bool) $item->is_main,
            ])->values(),
        ];
    }

    private function mapBrand(Brand $brand): array
    {
        return [
            'id' => $brand->id,
            'name' => $brand->name,
            'slug' => $brand->slug,
            'description' => $brand->description,
            'logo' => $this->imageUrl($brand->logo),
            'cover_image' => $this->imageUrl($brand->cover_image),
        ];
    }

    private function imageUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        return asset('storage/'.$path);
    }

    private function branches(?Company $company): array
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

    private function navigationCategories(?Company $company): array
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
                'image' => $this->imageUrl($item->image),
                'children' => $item->children->map(fn (Category $child) => [
                    'id' => $child->id,
                    'name' => $child->name,
                    'slug' => $child->slug,
                ])->values(),
            ])->values()->all();
    }

    private function quickCategories(?Company $company): array
    {
        return collect($this->navigationCategories($company))->take(8)->all();
    }

    private function banners(?Company $company, array $sectionKeys): array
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
                'image' => $this->imageUrl($banner->image),
                'mobile_image' => $this->imageUrl($banner->mobile_image),
                'cta_label' => $banner->cta_label,
                'cta_url' => $banner->cta_url,
                'badge' => $banner->badge,
                'background_style' => $banner->background_style,
            ])->values()->all();
    }

    private function categoryFloors(?Company $company): array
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
                $query = $this->productsQuery($company?->id)->where('category_id', $floor->category_id);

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
                        'image' => $this->imageUrl($floor->category?->image),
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
                        'image' => $this->imageUrl($floor->banner->image),
                        'mobile_image' => $this->imageUrl($floor->banner->mobile_image),
                        'cta_label' => $floor->banner->cta_label,
                        'cta_url' => $floor->banner->cta_url,
                        'badge' => $floor->banner->badge,
                        'background_style' => $floor->banner->background_style,
                    ] : null,
                    'products' => $query->take((int) $floor->product_limit)->get()->map(fn (Product $item) => $this->mapProduct($item))->values(),
                ];
            })->values()->all();
    }

    private function benefitItems(?Company $company): array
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

    private function footerColumns(?Company $company): array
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

    private function settings(?Company $company): array
    {
        $setting = StorefrontSetting::query()->forCompany($company?->id)->first();

        return [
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

    private function paymentGateways(?Company $company): array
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
