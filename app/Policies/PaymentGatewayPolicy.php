<?php

namespace App\Policies;

use App\Models\PaymentGateway;
use App\Models\User;

class PaymentGatewayPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('payment-gateways.view') || $user->isSuperAdmin();
    }
}
