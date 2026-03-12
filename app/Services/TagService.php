<?php

namespace App\Services;

use App\Models\Tag;
use App\Models\User;
use App\Support\CompanyContext;
use App\Support\UniqueSlug;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class TagService
{
    public function list(User $user): LengthAwarePaginator
    {
        return Tag::query()
            ->forUser($user)
            ->orderBy('name')
            ->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): Tag
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);
        $data['slug'] = UniqueSlug::resolve(Tag::class, 'slug', $data['name'] ?? '', $data['company_id'], null);

        return Tag::create($data);
    }

    public function update(Tag $tag, array $data): Tag
    {
        if (isset($data['name']) && $data['name'] !== $tag->name) {
            $data['slug'] = UniqueSlug::resolve(Tag::class, 'slug', $data['name'], $tag->company_id, $tag->id);
        }
        $tag->update($data);

        return $tag->fresh();
    }

    public function destroy(Tag $tag): void
    {
        $tag->delete();
    }
}
