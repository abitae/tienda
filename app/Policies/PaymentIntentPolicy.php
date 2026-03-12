<?php

namespace App\Policies;

use App\Models\PaymentIntent;
use App\Models\User;

class PaymentIntentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('payment-intents.view') || $user->isSuperAdmin();
    }

    public function view(User $user, PaymentIntent $paymentIntent): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $paymentIntent->company_id;
    }

    public function create(User $user): bool
    {
        return $user->can('payment-intents.view') || $user->isSuperAdmin();
    }
}
