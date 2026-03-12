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

        $branch = Branch::where('company_id', $company->id)->where('code', 'MAIN')->first();
        $branchGateway = $branch
            ? BranchPaymentGateway::where('company_id', $company->id)->where('branch_id', $branch->id)->where('is_default', true)->first()
            : null;

        if (! $branch || ! $branchGateway) {
            return;
        }

        $orderPaid = Order::where('company_id', $company->id)->where('order_number', 'ORD-00001')->first();
        if ($orderPaid && $orderPaid->paymentIntents()->count() === 0) {
            PaymentIntent::create([
                'company_id' => $company->id,
                'branch_id' => $branch->id,
                'order_id' => $orderPaid->id,
                'payment_gateway_id' => $branchGateway->payment_gateway_id,
                'company_payment_gateway_id' => $branchGateway->company_payment_gateway_id,
                'branch_payment_gateway_id' => $branchGateway->id,
                'provider_reference' => 'pi_demo_' . $orderPaid->id,
                'provider_payment_id' => 'pay_demo_' . $orderPaid->id,
                'payment_method' => 'card',
                'currency' => 'PEN',
                'amount' => $orderPaid->total,
                'status' => PaymentIntentStatus::APPROVED,
                'request_payload' => ['order_id' => $orderPaid->id],
                'response_payload' => ['status' => 'approved'],
                'paid_at' => $orderPaid->paid_at,
            ]);
        }
    }
}
