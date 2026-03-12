<?php

namespace App\Policies;

use App\Models\Refund;
use App\Models\User;

class RefundPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('payments.view') || $user->isSuperAdmin();
    }

    public function view(User $user, Refund $refund): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $refund->company_id;
    }

    public function create(User $user): bool
    {
        return $user->can('payments.refund') || $user->isSuperAdmin();
    }
}
