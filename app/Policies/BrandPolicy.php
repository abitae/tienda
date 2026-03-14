<?php

namespace App\Policies;

use App\Models\Brand;
use App\Models\User;

class BrandPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Brand $brand): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $brand->company_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Brand $brand): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $brand->company_id;
    }

    public function delete(User $user, Brand $brand): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $brand->company_id;
    }
}
