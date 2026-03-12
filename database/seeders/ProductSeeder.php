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

        $category = Category::where('company_id', $company->id)->where('slug', 'phones')->first();
        $tagNew = Tag::where('company_id', $company->id)->where('slug', 'new')->first();
        $tagFeatured = Tag::where('company_id', $company->id)->where('slug', 'featured')->first();

        $product = Product::firstOrCreate(
            [
                'company_id' => $company->id,
                'sku' => 'DEMO-SKU-001',
            ],
            [
                'category_id' => $category?->id,
                'name' => 'Demo Smartphone',
                'slug' => 'demo-smartphone',
                'short_description' => 'Smartphone de demostración',
                'description' => 'Descripción larga del producto demo.',
                'barcode' => '750000000001',
                'brand' => 'Demo Brand',
                'price' => 999.99,
                'sale_price' => 899.99,
                'cost_price' => 500.00,
                'tax_rate' => 18,
                'is_active' => true,
                'featured' => true,
                'track_stock' => true,
                'allow_backorders' => false,
                'requires_shipping' => true,
                'status' => 'published',
            ]
        );

        if ($tagNew) {
            $product->tags()->syncWithoutDetaching([$tagNew->id]);
        }
        if ($tagFeatured) {
            $product->tags()->syncWithoutDetaching([$tagFeatured->id]);
        }

        if ($product->images()->count() === 0) {
            ProductImage::create([
                'product_id' => $product->id,
                'image_path' => 'products/demo-placeholder.jpg',
                'alt_text' => 'Demo Smartphone',
                'sort_order' => 0,
                'is_main' => true,
            ]);
        }

        $branch = $company->branches()->where('code', 'MAIN')->first();
        if ($branch && $product->productStocks()->where('branch_id', $branch->id)->doesntExist()) {
            ProductStock::create([
                'company_id' => $company->id,
                'branch_id' => $branch->id,
                'product_id' => $product->id,
                'stock' => 50,
                'reserved_stock' => 0,
                'min_stock' => 5,
                'is_available' => true,
            ]);
        }
    }
}
