<?php

namespace App\Services;

use App\Models\StorefrontFeatureGroup;
use App\Models\User;
use App\Support\CompanyContext;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Arr;

class StorefrontFeatureGroupService
{
    public function list(User $user, ?string $groupType = null): LengthAwarePaginator
    {
        $query = StorefrontFeatureGroup::query()
            ->forUser($user)
            ->with('items')
            ->orderBy('sort_order')
            ->orderBy('title');

        if ($groupType !== null) {
            $query->where('group_type', $groupType);
        }

        return $query->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): StorefrontFeatureGroup
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);
        $items = Arr::pull($data, 'items', []);
        $group = StorefrontFeatureGroup::create($data);
        $this->syncItems($group, $items);

        return $group->load('items');
    }

    public function update(StorefrontFeatureGroup $group, array $data): StorefrontFeatureGroup
    {
        $items = Arr::pull($data, 'items', null);
        $group->update($data);

        if ($items !== null) {
            $this->syncItems($group, $items);
        }

        return $group->fresh('items');
    }

    public function destroy(StorefrontFeatureGroup $group): void
    {
        $group->delete();
    }

    private function syncItems(StorefrontFeatureGroup $group, array $items): void
    {
        $group->items()->delete();

        collect($items)->each(function (array $item, int $index) use ($group): void {
            $group->items()->create([
                'title' => $item['title'],
                'subtitle' => $item['subtitle'] ?? null,
                'description' => $item['description'] ?? null,
                'icon' => $item['icon'] ?? null,
                'url' => $item['url'] ?? null,
                'badge' => $item['badge'] ?? null,
                'is_active' => (bool) ($item['is_active'] ?? true),
                'sort_order' => $item['sort_order'] ?? $index,
            ]);
        });
    }
}
