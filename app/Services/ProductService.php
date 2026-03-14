<?php

namespace App\Services;

use App\Models\Brand;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\User;
use App\Support\CompanyContext;
use App\Support\UniqueSlug;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Validation\ValidationException;

class ProductService
{
    public function list(User $user): LengthAwarePaginator
    {
        $query = Product::query()
            ->forUser($user)
            ->with(['category', 'brandEntity', 'tags', 'images']);

        if (request()->has('category_id')) {
            $query->where('category_id', request()->input('category_id'));
        }
        if (request()->has('status')) {
            $query->where('status', request()->input('status'));
        }
        if (request()->boolean('featured')) {
            $query->featured();
        }
        if (request()->boolean('active_only')) {
            $query->active();
        }
        if (request()->filled('search')) {
            $query->whereSearch(request()->input('search'));
        }

        return $query->orderBy('name')->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): Product
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);
        $data['slug'] = UniqueSlug::resolve(Product::class, 'slug', $data['name'] ?? '', $data['company_id'], null);
        $data['sku'] = UniqueSlug::resolve(Product::class, 'sku', $data['sku'] ?? '', $data['company_id'], null, false);

        $tagIds = $data['tag_ids'] ?? null;
        $images = $data['images'] ?? null;
        unset($data['tag_ids']);
        unset($data['images']);

        $this->hydrateBrandLabel($data);

        $product = Product::create($data);

        if ($tagIds !== null) {
            $product->tags()->sync($tagIds);
        }

        if ($images !== null) {
            $this->syncImages($product, $images);
        }

        $this->validatePublishable($product);

        return $product->load(['category', 'brandEntity', 'tags', 'images']);
    }

    public function update(Product $product, array $data): Product
    {
        if (isset($data['name']) && $data['name'] !== $product->name) {
            $data['slug'] = UniqueSlug::resolve(Product::class, 'slug', $data['name'], $product->company_id, $product->id);
        }
        if (isset($data['sku']) && $data['sku'] !== $product->sku) {
            $data['sku'] = UniqueSlug::resolve(Product::class, 'sku', $data['sku'], $product->company_id, $product->id, false);
        }

        $tagIds = $data['tag_ids'] ?? null;
        $images = $data['images'] ?? null;
        unset($data['tag_ids']);
        unset($data['images']);

        $this->hydrateBrandLabel($data);

        $product->update($data);

        if ($tagIds !== null) {
            $product->tags()->sync($tagIds);
        }

        if ($images !== null) {
            $this->syncImages($product, $images);
        }

        $this->validatePublishable($product);

        return $product->fresh(['category', 'brandEntity', 'tags', 'images']);
    }

    public function destroy(Product $product): void
    {
        $product->delete();
    }

    private function hydrateBrandLabel(array &$data): void
    {
        if (empty($data['brand_id'])) {
            return;
        }

        $brand = Brand::query()->find($data['brand_id']);

        if ($brand) {
            $data['brand'] = $brand->name;
        }
    }

    private function syncImages(Product $product, array $images): void
    {
        $normalized = collect($images)
            ->map(fn (array $item, int $index) => [
                'image_path' => $item['image_path'],
                'alt_text' => $item['alt_text'] ?? $product->name,
                'sort_order' => $item['sort_order'] ?? $index,
                'is_main' => (bool) ($item['is_main'] ?? false),
            ])
            ->sortBy('sort_order')
            ->values();

        if ($normalized->isEmpty()) {
            return;
        }

        if (! $normalized->contains(fn (array $item) => $item['is_main'])) {
            $first = $normalized->first();
            $normalized = $normalized->map(fn (array $item) => $item === $first ? array_merge($item, ['is_main' => true]) : $item);
        }

        $product->images()->delete();

        $normalized->each(function (array $item) use ($product): void {
            ProductImage::create([
                'product_id' => $product->id,
                'image_path' => $item['image_path'],
                'alt_text' => $item['alt_text'],
                'sort_order' => $item['sort_order'],
                'is_main' => $item['is_main'],
            ]);
        });
    }

    private function validatePublishable(Product $product): void
    {
        $product->loadMissing('images');

        if ($product->status !== Product::STATUS_PUBLISHED) {
            return;
        }

        $errors = [];

        if ($product->category_id === null) {
            $errors['category_id'] = 'Un producto publicado debe tener categoria.';
        }

        if ($product->brand_id === null && blank($product->brand)) {
            $errors['brand_id'] = 'Un producto publicado debe tener marca.';
        }

        if ($product->images->isEmpty()) {
            $errors['images'] = 'Un producto publicado debe tener al menos una imagen.';
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }
    }
}
