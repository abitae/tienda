<?php

namespace App\Policies;

use App\Models\ProductStock;
use App\Models\User;

class ProductStockPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, ProductStock $productStock): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $productStock->company_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, ProductStock $productStock): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $productStock->company_id;
    }

    public function delete(User $user, ProductStock $productStock): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $productStock->company_id;
    }
}
