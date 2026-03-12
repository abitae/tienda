<?php

namespace App\Services;

use App\Models\Company;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class CompanyService
{
    /**
     * List companies: all for superadmin, only own for others.
     */
    public function list(User $user): LengthAwarePaginator|Collection
    {
        $query = Company::query()->orderBy('name');

        if (! $user->isSuperAdmin()) {
            $query->where('id', $user->company_id);
        }

        return $query->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data): Company
    {
        return Company::create($data);
    }

    public function update(Company $company, array $data): Company
    {
        $company->update($data);

        return $company->fresh();
    }
}
