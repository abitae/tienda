<?php

namespace App\Services;

use App\Models\StorefrontCategoryFloor;
use App\Models\User;
use App\Support\CompanyContext;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class StorefrontCategoryFloorService
{
    public function list(User $user): LengthAwarePaginator
    {
        return StorefrontCategoryFloor::query()
            ->forUser($user)
            ->with(['category', 'banner'])
            ->orderBy('sort_order')
            ->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): StorefrontCategoryFloor
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);

        return StorefrontCategoryFloor::create($data)->load(['category', 'banner']);
    }

    public function update(StorefrontCategoryFloor $floor, array $data): StorefrontCategoryFloor
    {
        $floor->update($data);

        return $floor->fresh(['category', 'banner']);
    }

    public function destroy(StorefrontCategoryFloor $floor): void
    {
        $floor->delete();
    }
}
