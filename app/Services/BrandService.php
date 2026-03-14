<?php

namespace App\Services;

use App\Models\Brand;
use App\Models\User;
use App\Support\CompanyContext;
use App\Support\UniqueSlug;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class BrandService
{
    public function list(User $user): LengthAwarePaginator
    {
        $query = Brand::query()->forUser($user)->orderBy('sort_order')->orderBy('name');

        if (request()->boolean('active_only')) {
            $query->active();
        }

        if (request()->filled('search')) {
            $term = request()->string('search')->toString();
            $query->where('name', 'like', "%{$term}%");
        }

        return $query->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): Brand
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);
        $data['slug'] = UniqueSlug::resolve(Brand::class, 'slug', $data['name'] ?? '', $data['company_id'], null);

        return Brand::create($data);
    }

    public function update(Brand $brand, array $data): Brand
    {
        if (isset($data['name']) && $data['name'] !== $brand->name) {
            $data['slug'] = UniqueSlug::resolve(Brand::class, 'slug', $data['name'], $brand->company_id, $brand->id);
        }

        $brand->update($data);

        return $brand->fresh();
    }

    public function destroy(Brand $brand): void
    {
        $brand->delete();
    }
}
