<?php

namespace App\Support;

use App\Models\User;

final class CompanyContext
{
    /**
     * Resuelve company_id para creación de recursos: superadmin puede enviar company_id, resto usa user->company_id.
     */
    public static function resolveCompanyId(User $user, ?int $requested = null): ?int
    {
        if ($user->isSuperAdmin() && $requested !== null) {
            return $requested;
        }

        return $user->company_id;
    }
}
