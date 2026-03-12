<?php

namespace App\Traits;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Modelos con company_id: aplica scope forUser según usuario autenticado (superadmin ve todo).
 */
trait BelongsToCompany
{
    public function scopeForUser(Builder $query, User $user): Builder
    {
        return $query->forCompany($user->isSuperAdmin() ? null : $user->company_id);
    }
}
