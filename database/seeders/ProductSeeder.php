<?php

namespace Database\Seeders;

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
        $tags = Tag::where('company_id', $company->id)->get()->keyBy('slug');
        $branches = $company->branches()->get();

        if ($branches->isEmpty()) {
            return;
        }

        $templates = [
            ['cat' => 'phones', 'prefix' => 'Smartphone', 'price_min' => 399, 'price_max' => 1499],
            ['cat' => 'phones', 'prefix' => 'Teléfono', 'price_min' => 99, 'price_max' => 349],
            ['cat' => 'laptops', 'prefix' => 'Laptop', 'price_min' => 899, 'price_max' => 2999],
            ['cat' => 'laptops', 'prefix' => 'Notebook', 'price_min' => 499, 'price_max' => 1299],
            ['cat' => 'tablets', 'prefix' => 'Tablet', 'price_min' => 199, 'price_max' => 799],
            ['cat' => 'accessories', 'prefix' => 'Funda', 'price_min' => 15, 'price_max' => 59],
            ['cat' => 'accessories', 'prefix' => 'Cargador', 'price_min' => 19, 'price_max' => 89],
            ['cat' => 'accessories', 'prefix' => 'Cable', 'price_min' => 9, 'price_max' => 39],
            ['cat' => 'audio', 'prefix' => 'Audífonos', 'price_min' => 29, 'price_max' => 299],
            ['cat' => 'audio', 'prefix' => 'Speaker', 'price_min' => 49, 'price_max' => 199],
            ['cat' => 'smartwatch', 'prefix' => 'Smartwatch', 'price_min' => 99, 'price_max' => 449],
            ['cat' => 'home-appliances', 'prefix' => 'Licuadora', 'price_min' => 79, 'price_max' => 199],
            ['cat' => 'home-appliances', 'prefix' => 'Cafetera', 'price_min' => 89, 'price_max' => 349],
            ['cat' => 'electronics', 'prefix' => 'Monitor', 'price_min' => 149, 'price_max' => 599],
        ];

        for ($i = 1; $i <= 100; $i++) {
            $t = $templates[($i - 1) % count($templates)];
            $category = $categories->get($t['cat']) ?? $categories->first();
            $name = $t['prefix'] . ' ' . ($t['prefix'] === 'Smartphone' || $t['prefix'] === 'Laptop' ? 'Modelo ' : '') . $i;
            $slug = 'producto-' . $i . '-' . \Illuminate\Support\Str::random(4);
            $price = (float) rand($t['price_min'], $t['price_max']) + (rand(0, 99) / 100);
            $salePrice = rand(0, 100) > 40 ? round($price * (0.85 + (rand(0, 15) / 100)), 2) : null;
            $sku = 'PROD-' . str_pad((string) $i, 5, '0', STR_PAD_LEFT);

            $product = Product::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'sku' => $sku,
                ],
                [
                    'category_id' => $category?->id,
                    'name' => $name,
                    'slug' => $slug,
                    'short_description' => 'Descripción corta de ' . $name,
                    'description' => 'Descripción larga del producto ' . $name . '. Ideal para pruebas y demostración.',
                    'barcode' => '750' . str_pad((string) $i, 9, '0', STR_PAD_LEFT),
                    'brand' => ['Demo', 'Tech', 'Pro', 'Basic'][$i % 4],
                    'price' => $price,
                    'sale_price' => $salePrice,
                    'cost_price' => round($price * (0.4 + (rand(0, 20) / 100)), 2),
                    'tax_rate' => 18,
                    'is_active' => true,
                    'featured' => $i <= 15,
                    'track_stock' => true,
                    'allow_backorders' => false,
                    'requires_shipping' => true,
                    'status' => 'published',
                ]
            );

            if ($product->tags()->count() === 0 && $tags->isNotEmpty()) {
                $tagIds = $tags->count() >= 2 ? $tags->random(2)->pluck('id')->toArray() : $tags->pluck('id')->toArray();
                $product->tags()->syncWithoutDetaching($tagIds);
            }

            if ($product->images()->count() === 0) {
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => 'products/placeholder.jpg',
                    'alt_text' => $product->name,
                    'sort_order' => 0,
                    'is_main' => true,
                ]);
            }

            foreach ($branches as $branch) {
                if ($product->productStocks()->where('branch_id', $branch->id)->exists()) {
                    continue;
                }
                ProductStock::create([
                    'company_id' => $company->id,
                    'branch_id' => $branch->id,
                    'product_id' => $product->id,
                    'stock' => rand(5, 120),
                    'reserved_stock' => 0,
                    'min_stock' => rand(2, 10),
                    'is_available' => true,
                ]);
            }
        }
    }
}
