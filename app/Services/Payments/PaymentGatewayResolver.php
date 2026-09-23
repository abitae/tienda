<?php

namespace App\Services\Payments;

use App\Exceptions\NoPaymentGatewayResolvedException;
use App\Models\Order;
use App\Models\BranchPaymentGateway;
use App\Models\CompanyPaymentGateway;

class PaymentGatewayResolver
{
    public function resolveForOrder(Order $order, ?string $gatewayCode = null): ResolvedPaymentConfig
    {
        if (filled($gatewayCode)) {
            $matched = $this->resolveEnabledByCode($order, $gatewayCode);
            if ($matched) {
                return $matched;
            }
        }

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

        $fallback = CompanyPaymentGateway::query()
            ->where('company_id', $order->company_id)
            ->enabled()
            ->with('paymentGateway')
            ->orderByDesc('is_default')
            ->latest('id')
            ->first();

        if ($fallback) {
            return new ResolvedPaymentConfig($fallback, null);
        }

        throw new NoPaymentGatewayResolvedException();
    }

    private function resolveEnabledByCode(Order $order, string $gatewayCode): ?ResolvedPaymentConfig
    {
        $companyGateway = CompanyPaymentGateway::query()
            ->where('company_id', $order->company_id)
            ->enabled()
            ->whereHas('paymentGateway', fn ($query) => $query->where('code', $gatewayCode)->where('is_active', true))
            ->with('paymentGateway')
            ->orderByDesc('is_default')
            ->latest('id')
            ->first();

        if (! $companyGateway) {
            return null;
        }

        if ($order->branch_id) {
            $branchGateway = BranchPaymentGateway::query()
                ->where('branch_id', $order->branch_id)
                ->where('company_id', $order->company_id)
                ->where('company_payment_gateway_id', $companyGateway->id)
                ->enabled()
                ->first();

            if ($branchGateway) {
                return new ResolvedPaymentConfig($companyGateway, $branchGateway->id);
            }
        }

        return new ResolvedPaymentConfig($companyGateway, null);
    }
}
