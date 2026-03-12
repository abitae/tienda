<?php

namespace App\Policies;

use App\Models\CompanyPaymentGateway;
use App\Models\User;

class CompanyPaymentGatewayPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('payment-gateways.view') || $user->isSuperAdmin();
    }

    public function view(User $user, CompanyPaymentGateway $companyPaymentGateway): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $companyPaymentGateway->company_id;
    }

    public function create(User $user): bool
    {
        return $user->can('payment-gateways.create') || $user->isSuperAdmin();
    }

    public function update(User $user, CompanyPaymentGateway $companyPaymentGateway): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $companyPaymentGateway->company_id;
    }

    public function delete(User $user, CompanyPaymentGateway $companyPaymentGateway): bool
    {
        return $user->can('payment-gateways.delete') && ($user->isSuperAdmin() || $user->company_id === $companyPaymentGateway->company_id);
    }
}
