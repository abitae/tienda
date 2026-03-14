<?php

namespace App\Policies;

use App\Models\SunatSeries;
use App\Models\User;

class SunatSeriesPolicy
{
    public function viewAny(User $user): bool
    {
        return (bool) $user;
    }

    public function view(User $user, SunatSeries $series): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $series->company_id;
    }

    public function update(User $user, SunatSeries $series): bool
    {
        return $this->view($user, $series);
    }
}
