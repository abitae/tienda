<?php

namespace App\Policies;

use App\Models\PaymentWebhook;
use App\Models\User;

class PaymentWebhookPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('payment-webhooks.view') || $user->isSuperAdmin();
    }

    public function view(User $user, PaymentWebhook $paymentWebhook): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }
        if ($paymentWebhook->company_id === null) {
            return true;
        }
        return $user->company_id === $paymentWebhook->company_id;
    }
}
