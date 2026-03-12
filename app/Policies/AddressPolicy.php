<?php

namespace App\Policies;

use App\Models\Address;
use App\Models\User;

class AddressPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Address $address): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $address->company_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Address $address): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $address->company_id;
    }

    public function delete(User $user, Address $address): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $address->company_id;
    }
}
