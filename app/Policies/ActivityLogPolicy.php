<?php

namespace App\Policies;

use App\Models\ActivityLog;
use App\Models\User;

class ActivityLogPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, ActivityLog $activityLog): bool
    {
        return $user->isSuperAdmin() || ($activityLog->company_id !== null && $user->company_id === $activityLog->company_id);
    }
}
