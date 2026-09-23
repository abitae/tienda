<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Web\Concerns\BuildsStorefrontProps;
use App\Models\Brand;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    use BuildsStorefrontProps;
    public function home(Request $request): Response
    {
        $company = $this->resolveStorefrontCompany();

        return Inertia::render('storefront/home', array_merge(
            $this->baseStorefrontProps($company),
            [
                'filters' => $this->storefrontFilters($request),
                'featuredProducts' => $this->storefrontProductsQuery($company?->id)->featured()->take(8)->get()->map(fn (Product $item) => $this->mapProduct($item))->values(),
                'latestProducts' => $this->storefrontProductsQuery($company?->id)->latest('id')->take(8)->get()->map(fn (Product $item) => $this->mapProduct($item))->values(),
                'saleProducts' => $this->storefrontProductsQuery($company?->id)->whereNotNull('sale_price')->latest('id')->take(8)->get()->map(fn (Product $item) => $this->mapProduct($item))->values(),
            ]
        ));
    }

    public function catalog(Request $request): Response
    {
        $company = $this->resolveStorefrontCompany();
        $query = $this->storefrontProductsQuery($company?->id);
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
                'filters' => $this->storefrontFilters($request),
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
        $company = $this->resolveStorefrontCompany();
        $products = $this->storefrontProductsQuery($company?->id)
            ->whereNotNull('sale_price')
            ->latest('id')
            ->paginate(18)
            ->withQueryString();

        return Inertia::render('storefront/catalog', array_merge(
            $this->baseStorefrontProps($company),
            [
                'filters' => array_merge($this->storefrontFilters($request), ['offers_only' => true]),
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
        $company = $this->resolveStorefrontCompany();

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
        $company = $this->resolveStorefrontCompany();
        $brand = Brand::query()->forCompany($company?->id)->active()->where('slug', $slug)->firstOrFail();
        $products = $this->storefrontProductsQuery($company?->id)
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
        $company = $this->resolveStorefrontCompany();
        $product = $this->storefrontProductsQuery($company?->id)
            ->where('slug', $slug)
            ->firstOrFail();

        $related = $this->storefrontProductsQuery($company?->id)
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
        $company = $this->resolveStorefrontCompany();

        return Inertia::render('storefront/cart', array_merge(
            $this->baseStorefrontProps($company),
            [
                'recommendedProducts' => $this->storefrontProductsQuery($company?->id)->featured()->take(4)->get()->map(fn (Product $item) => $this->mapProduct($item))->values(),
            ]
        ));
    }

    public function checkout(): Response
    {
        $company = $this->resolveStorefrontCompany();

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

}
