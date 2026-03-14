<?php

namespace App\Services\Payments;

use App\Exceptions\NoPaymentGatewayResolvedException;
use App\Models\Order;
use App\Models\BranchPaymentGateway;
use App\Models\CompanyPaymentGateway;

class PaymentGatewayResolver
{
    public function resolveForOrder(Order $order): ResolvedPaymentConfig
    {
        if ($order->branch_id) {
            $branchGateway = BranchPaymentGateway::query()
                ->where('branch_id', $order->branch_id)
                ->where('company_id', $order->company_id)
                ->enabled()
                ->default()
                ->with(['companyPaymentGateway.paymentGateway'])
                ->first();
            if ($branchGateway && $branchGateway->companyPaymentGateway) {
                return new ResolvedPaymentConfig(
                    $branchGateway->companyPaymentGateway,
                    $branchGateway->id,
                );
            }
        }

        $companyGateway = CompanyPaymentGateway::query()
            ->where('company_id', $order->company_id)
            ->enabled()
            ->default()
            ->with('paymentGateway')
            ->first();
        if ($companyGateway) {
            return new ResolvedPaymentConfig($companyGateway, null);
        }

        throw new NoPaymentGatewayResolvedException();
    }
}
