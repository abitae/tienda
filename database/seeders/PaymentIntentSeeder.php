<?php

namespace Database\Seeders;

use App\Enums\PaymentIntentStatus;
use App\Models\Branch;
use App\Models\BranchPaymentGateway;
use App\Models\Company;
use App\Models\Order;
use App\Models\PaymentIntent;
use Illuminate\Database\Seeder;

class PaymentIntentSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $orders = Order::where('company_id', $company->id)
            ->where('payment_status', Order::PAYMENT_STATUS_PAID)
            ->where('payment_method', 'online_gateway')
            ->get();

        foreach ($orders as $order) {
            if ($order->paymentIntents()->count() > 0) {
                continue;
            }

            $branch = Branch::find($order->branch_id);
            if (! $branch) {
                continue;
            }

            $branchGateway = BranchPaymentGateway::where('company_id', $company->id)
                ->where('branch_id', $branch->id)
                ->where('is_default', true)
                ->first();

            if (! $branchGateway) {
                $branchGateway = BranchPaymentGateway::where('company_id', $company->id)
                    ->where('branch_id', $branch->id)
                    ->first();
            }

            if (! $branchGateway) {
                continue;
            }

            PaymentIntent::create([
                'company_id' => $company->id,
                'branch_id' => $branch->id,
                'order_id' => $order->id,
                'payment_gateway_id' => $branchGateway->payment_gateway_id,
                'company_payment_gateway_id' => $branchGateway->company_payment_gateway_id,
                'branch_payment_gateway_id' => $branchGateway->id,
                'provider_reference' => 'pi_seed_' . $order->id . '_' . uniqid(),
                'provider_payment_id' => 'pay_seed_' . $order->id,
                'payment_method' => 'card',
                'currency' => 'PEN',
                'amount' => $order->total,
                'status' => PaymentIntentStatus::APPROVED,
                'request_payload' => ['order_id' => $order->id],
                'response_payload' => ['status' => 'approved'],
                'paid_at' => $order->paid_at,
            ]);
        }
    }
}
