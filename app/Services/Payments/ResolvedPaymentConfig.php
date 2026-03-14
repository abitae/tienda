<?php

namespace App\Services\Payments;

use App\Models\CompanyPaymentGateway;

final class ResolvedPaymentConfig
{
    public function __construct(
        public readonly CompanyPaymentGateway $companyPaymentGateway,
        public readonly ?int $branchPaymentGatewayId,
    ) {}

    public function getPaymentGatewayId(): int
    {
        return $this->companyPaymentGateway->payment_gateway_id;
    }

    public function getCompanyPaymentGatewayId(): int
    {
        return $this->companyPaymentGateway->id;
    }
}
