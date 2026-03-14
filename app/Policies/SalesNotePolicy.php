<?php

namespace App\Policies;

use App\Models\SalesNote;
use App\Models\User;

class SalesNotePolicy
{
    public function viewAny(User $user): bool
    {
        return (bool) $user;
    }

    public function view(User $user, SalesNote $salesNote): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $salesNote->company_id;
    }

    public function update(User $user, SalesNote $salesNote): bool
    {
        return $this->view($user, $salesNote);
    }
}
