<?php

namespace App\Policies;

use App\Models\Coupon;
use App\Models\User;

class CouponPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Coupon $coupon): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $coupon->company_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Coupon $coupon): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $coupon->company_id;
    }

    public function delete(User $user, Coupon $coupon): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $coupon->company_id;
    }
}
