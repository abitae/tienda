<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Company;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductStock;
use App\Models\Tag;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();

        if (! $company) {
            return;
        }

        $categories = Category::where('company_id', $company->id)->get()->keyBy('slug');
        $brands = Brand::where('company_id', $company->id)->get()->keyBy('slug');
        $tags = Tag::where('company_id', $company->id)->get()->keyBy('slug');
        $branches = $company->branches()->get();

        if ($branches->isEmpty()) {
            return;
        }

        $templates = [
            ['cat' => 'phones', 'brand' => 'pulse', 'prefix' => 'Smartphone', 'price_min' => 399, 'price_max' => 1499],
            ['cat' => 'phones', 'brand' => 'nova', 'prefix' => 'Telefono', 'price_min' => 99, 'price_max' => 349],
            ['cat' => 'laptops', 'brand' => 'studio', 'prefix' => 'Laptop', 'price_min' => 899, 'price_max' => 2999],
            ['cat' => 'laptops', 'brand' => 'nova', 'prefix' => 'Notebook', 'price_min' => 499, 'price_max' => 1299],
            ['cat' => 'tablets', 'brand' => 'nova', 'prefix' => 'Tablet', 'price_min' => 199, 'price_max' => 799],
            ['cat' => 'accessories', 'brand' => 'volt', 'prefix' => 'Funda', 'price_min' => 15, 'price_max' => 59],
            ['cat' => 'accessories', 'brand' => 'volt', 'prefix' => 'Cargador', 'price_min' => 19, 'price_max' => 89],
            ['cat' => 'accessories', 'brand' => 'volt', 'prefix' => 'Cable', 'price_min' => 9, 'price_max' => 39],
            ['cat' => 'audio', 'brand' => 'pulse', 'prefix' => 'Audifonos', 'price_min' => 29, 'price_max' => 299],
            ['cat' => 'audio', 'brand' => 'pulse', 'prefix' => 'Speaker', 'price_min' => 49, 'price_max' => 199],
            ['cat' => 'smartwatch', 'brand' => 'orbit', 'prefix' => 'Smartwatch', 'price_min' => 99, 'price_max' => 449],
            ['cat' => 'home-appliances', 'brand' => 'casa-viva', 'prefix' => 'Licuadora', 'price_min' => 79, 'price_max' => 199],
            ['cat' => 'home-appliances', 'brand' => 'casa-viva', 'prefix' => 'Cafetera', 'price_min' => 89, 'price_max' => 349],
            ['cat' => 'electronics', 'brand' => 'studio', 'prefix' => 'Monitor', 'price_min' => 149, 'price_max' => 599],
        ];

        for ($i = 1; $i <= 60; $i++) {
            $template = $templates[($i - 1) % count($templates)];
            $category = $categories->get($template['cat']) ?? $categories->first();
            $brand = $brands->get($template['brand']) ?? $brands->first();
            $name = $template['prefix'].' '.($template['prefix'] === 'Smartphone' || $template['prefix'] === 'Laptop' ? 'Modelo ' : '').$i;
            $slug = \Illuminate\Support\Str::slug($name.'-'.$template['brand'].'-'.$i);
            $price = (float) rand($template['price_min'], $template['price_max']) + (rand(0, 99) / 100);
            $salePrice = rand(0, 100) > 40 ? round($price * (0.85 + (rand(0, 15) / 100)), 2) : null;
            $sku = 'SF-'.str_pad((string) $i, 5, '0', STR_PAD_LEFT);

            $product = Product::updateOrCreate(
                [
                    'company_id' => $company->id,
                    'sku' => $sku,
                ],
                [
                    'category_id' => $category?->id,
                    'name' => $name,
                    'slug' => $slug,
                    'short_description' => 'Seleccion comercial de '.$name.' para pruebas del storefront.',
                    'description' => 'Detalle extendido de '.$name.'. Este producto demo tiene marca, galeria, precio, stock y categoria para poblar la tienda visual.',
                    'barcode' => '750'.str_pad((string) $i, 9, '0', STR_PAD_LEFT),
                    'brand_id' => $brand?->id,
                    'brand' => $brand?->name,
                    'sunat_unit_code' => 'NIU',
                    'affectation_igv_code' => '10',
                    'price' => $price,
                    'sale_price' => $salePrice,
                    'cost_price' => round($price * (0.4 + (rand(0, 20) / 100)), 2),
                    'tax_rate' => 18,
                    'is_active' => true,
                    'featured' => $i <= 18,
                    'track_stock' => true,
                    'allow_backorders' => false,
                    'requires_shipping' => true,
                    'status' => Product::STATUS_PUBLISHED,
                ]
            );

            if ($product->tags()->count() === 0 && $tags->isNotEmpty()) {
                $tagIds = $tags->count() >= 2 ? $tags->random(2)->pluck('id')->toArray() : $tags->pluck('id')->toArray();
                $product->tags()->syncWithoutDetaching($tagIds);
            }

            if ($product->images()->count() < 2) {
                $product->images()->delete();

                foreach ($this->galleryUrls($product->slug, $template['cat']) as $index => $url) {
                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_path' => $url,
                        'alt_text' => $product->name.' imagen '.($index + 1),
                        'sort_order' => $index,
                        'is_main' => $index === 0,
                    ]);
                }
            }

            foreach ($branches as $branch) {
                $stock = $product->productStocks()->firstOrNew([
                    'branch_id' => $branch->id,
                ]);

                $stock->fill([
                    'company_id' => $company->id,
                    'product_id' => $product->id,
                    'stock' => $stock->exists ? $stock->stock : rand(5, 120),
                    'reserved_stock' => 0,
                    'min_stock' => $stock->exists ? $stock->min_stock : rand(2, 10),
                    'is_available' => true,
                ])->save();
            }
        }
    }

    private function galleryUrls(string $slug, string $categorySlug): array
    {
        return [
            "https://picsum.photos/seed/{$categorySlug}-{$slug}-1/1200/1200",
            "https://picsum.photos/seed/{$categorySlug}-{$slug}-2/1200/1200",
            "https://picsum.photos/seed/{$categorySlug}-{$slug}-3/1200/1200",
        ];
    }
}
