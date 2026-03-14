<?php

namespace App\Policies;

use App\Models\CompanyEinvoiceConfig;
use App\Models\User;

class CompanyEinvoiceConfigPolicy
{
    public function view(User $user, CompanyEinvoiceConfig $config): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $config->company_id;
    }

    public function update(User $user, CompanyEinvoiceConfig $config): bool
    {
        return $this->view($user, $config);
    }
}
