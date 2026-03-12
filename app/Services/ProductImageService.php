<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductImage;

class ProductImageService
{
    public function store(Product $product, array $data): ProductImage
    {
        if (! empty($data['is_main'])) {
            $product->images()->update(['is_main' => false]);
        }
        $maxOrder = $product->images()->max('sort_order') ?? 0;
        $data['sort_order'] = $data['sort_order'] ?? ($maxOrder + 1);

        return $product->images()->create($data);
    }

    public function update(ProductImage $image, array $data): ProductImage
    {
        if (! empty($data['is_main'])) {
            $image->product->images()->update(['is_main' => false]);
        }
        $image->update($data);

        return $image->fresh();
    }

    public function destroy(ProductImage $image): void
    {
        $image->delete();
    }
}
