<?php

namespace Database\Seeders;

use App\Enums\RefundStatus;
use App\Models\Company;
use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Database\Seeder;

class RefundSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $payment = Payment::where('company_id', $company->id)
            ->where('status', Payment::STATUS_APPROVED)
            ->whereNotNull('payment_intent_id')
            ->first();

        if (! $payment || Refund::where('payment_id', $payment->id)->exists()) {
            return;
        }

        Refund::create([
            'company_id' => $company->id,
            'order_id' => $payment->order_id,
            'payment_id' => $payment->id,
            'payment_gateway_id' => $payment->payment_gateway_id,
            'amount' => round((float) $payment->amount / 2, 2),
            'status' => RefundStatus::APPROVED,
            'provider_refund_id' => 'ref_demo_' . $payment->id,
            'response_payload' => ['status' => 'approved'],
        ]);
    }
}
