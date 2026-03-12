<?php

namespace App\Services;

use App\Models\User;
use App\Support\CompanyContext;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;

class UserService
{
    public function list(User $authUser): LengthAwarePaginator
    {
        $query = User::query()
            ->with(['company', 'branch', 'roles'])
            ->orderBy('name');

        if (! $authUser->isSuperAdmin()) {
            $query->forCompany($authUser->company_id);
        }

        return $query->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $authUser): User
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($authUser, $data['company_id'] ?? null);

        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }

        $user = User::create($data);

        if (! empty($data['roles'])) {
            $user->syncRoles($data['roles']);
        }

        return $user->load(['company', 'branch', 'roles']);
    }

    public function update(User $user, array $data): User
    {
        if (! empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        if (array_key_exists('roles', $data)) {
            $user->syncRoles($data['roles'] ?? []);
        }

        return $user->fresh(['company', 'branch', 'roles']);
    }

    public function destroy(User $user): void
    {
        $user->delete();
    }
}
