<?php

namespace App\Services;

use App\Models\Category;
use App\Models\User;
use App\Support\CompanyContext;
use App\Support\UniqueSlug;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class CategoryService
{
    public function list(User $user, bool $tree = false): LengthAwarePaginator|Collection
    {
        $query = Category::query()
            ->forUser($user)
            ->with('parent')
            ->orderBy('sort_order')
            ->orderBy('name');

        if (request()->boolean('active_only')) {
            $query->active();
        }

        if ($tree) {
            return $query->whereNull('parent_id')->with('children')->get();
        }

        return $query->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): Category
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);
        $data['slug'] = UniqueSlug::resolve(Category::class, 'slug', $data['name'] ?? '', $data['company_id'], null);

        return Category::create($data);
    }

    public function update(Category $category, array $data): Category
    {
        if (isset($data['name']) && $data['name'] !== $category->name) {
            $data['slug'] = UniqueSlug::resolve(Category::class, 'slug', $data['name'], $category->company_id, $category->id);
        }
        $category->update($data);

        return $category->fresh();
    }

    public function destroy(Category $category): void
    {
        $category->delete();
    }

    public function reorder(array $orderedIds, User $user): void
    {
        foreach ($orderedIds as $position => $id) {
            Category::query()->forUser($user)->where('id', $id)->update(['sort_order' => $position]);
        }
    }
}
