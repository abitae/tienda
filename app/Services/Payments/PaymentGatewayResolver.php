<?php

namespace App\Services\Payments;

use App\Exceptions\NoPaymentGatewayResolvedException;
use App\Models\Order;
use App\Models\CompanyPaymentGateway;

class PaymentGatewayResolver
{
    public function resolveForOrder(Order $order): CompanyPaymentGateway
    {
        if ($order->branch_id) {
            $branchGateway = \App\Models\BranchPaymentGateway::query()
                ->where('branch_id', $order->branch_id)
                ->where('company_id', $order->company_id)
                ->enabled()
                ->default()
                ->with('companyPaymentGateway')
                ->first();
            if ($branchGateway && $branchGateway->companyPaymentGateway) {
                return $branchGateway->companyPaymentGateway;
            }
        }

        $companyGateway = CompanyPaymentGateway::query()
            ->where('company_id', $order->company_id)
            ->enabled()
            ->default()
            ->first();
        if ($companyGateway) {
            return $companyGateway;
        }

        throw new NoPaymentGatewayResolvedException();
    }
}
