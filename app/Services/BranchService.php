<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\User;
use App\Support\CompanyContext;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class BranchService
{
    public function list(User $user): LengthAwarePaginator
    {
        $query = Branch::query()
            ->with('company')
            ->orderBy('name');

        if (! $user->isSuperAdmin()) {
            $query->forCompany($user->company_id);
        }

        return $query->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): Branch
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);

        if (! empty($data['is_main'])) {
            Branch::where('company_id', $data['company_id'])->update(['is_main' => false]);
        }

        return Branch::create($data);
    }

    public function update(Branch $branch, array $data): Branch
    {
        if (! empty($data['is_main']) && $data['is_main']) {
            Branch::where('company_id', $branch->company_id)->where('id', '!=', $branch->id)->update(['is_main' => false]);
        }

        $branch->update($data);

        return $branch->fresh();
    }

    public function destroy(Branch $branch): void
    {
        $branch->delete();
    }
}
