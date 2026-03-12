<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentIntent;
use Illuminate\Database\Seeder;

class PaymentSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $orderPaid = Order::where('company_id', $company->id)->where('order_number', 'ORD-00001')->first();
        if (! $orderPaid || $orderPaid->payments()->count() > 0) {
            return;
        }

        $intent = PaymentIntent::where('company_id', $company->id)->where('order_id', $orderPaid->id)->first();

        Payment::create([
            'company_id' => $company->id,
            'order_id' => $orderPaid->id,
            'payment_intent_id' => $intent?->id,
            'payment_gateway_id' => $intent?->payment_gateway_id,
            'amount' => $orderPaid->total,
            'method' => Payment::METHOD_ONLINE_GATEWAY,
            'status' => Payment::STATUS_APPROVED,
            'reference' => 'ref_ord_' . $orderPaid->id,
            'transaction_id' => 'txn_demo_' . $orderPaid->id,
            'paid_at' => $orderPaid->paid_at,
        ]);

        $orderCash = Order::where('company_id', $company->id)->where('order_number', 'ORD-00003')->first();
        if ($orderCash && $orderCash->payments()->count() === 0) {
            Payment::create([
                'company_id' => $company->id,
                'order_id' => $orderCash->id,
                'payment_intent_id' => null,
                'payment_gateway_id' => null,
                'amount' => $orderCash->total,
                'method' => Payment::METHOD_CASH,
                'status' => Payment::STATUS_APPROVED,
                'reference' => 'EFECTIVO-' . $orderCash->order_number,
                'transaction_id' => null,
                'paid_at' => $orderCash->paid_at,
            ]);
        }
    }
}
