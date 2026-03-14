<?php

namespace App\Policies;

use App\Models\ShipmentGuide;
use App\Models\User;

class ShipmentGuidePolicy
{
    public function viewAny(User $user): bool
    {
        return (bool) $user;
    }

    public function view(User $user, ShipmentGuide $guide): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $guide->company_id;
    }

    public function update(User $user, ShipmentGuide $guide): bool
    {
        return $this->view($user, $guide);
    }
}
