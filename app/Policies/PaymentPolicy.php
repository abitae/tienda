<?php

namespace App\Policies;

use App\Models\Payment;
use App\Models\User;

class PaymentPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Payment $payment): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $payment->company_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Payment $payment): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $payment->company_id;
    }

    public function delete(User $user, Payment $payment): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $payment->company_id;
    }

    public function refund(User $user, Payment $payment): bool
    {
        return ($user->can('payments.refund') || $user->isSuperAdmin()) && ($user->isSuperAdmin() || $user->company_id === $payment->company_id);
    }
}
