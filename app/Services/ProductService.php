<?php

namespace App\Services;

use App\Models\Product;
use App\Models\User;
use App\Support\CompanyContext;
use App\Support\UniqueSlug;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class ProductService
{
    public function list(User $user): LengthAwarePaginator
    {
        $query = Product::query()
            ->forUser($user)
            ->with(['category', 'tags', 'images']);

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
        unset($data['tag_ids']);

        $product = Product::create($data);

        if ($tagIds !== null) {
            $product->tags()->sync($tagIds);
        }

        return $product->load(['category', 'tags', 'images']);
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
        unset($data['tag_ids']);

        $product->update($data);

        if ($tagIds !== null) {
            $product->tags()->sync($tagIds);
        }

        return $product->fresh(['category', 'tags', 'images']);
    }

    public function destroy(Product $product): void
    {
        $product->delete();
    }
}
