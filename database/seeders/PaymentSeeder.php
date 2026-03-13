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

        $orders = Order::where('company_id', $company->id)
            ->whereIn('payment_status', [Order::PAYMENT_STATUS_PAID, Order::PAYMENT_STATUS_PARTIALLY_PAID])
            ->get();

        foreach ($orders as $order) {
            if ($order->payments()->count() > 0) {
                continue;
            }

            $intent = PaymentIntent::where('order_id', $order->id)->first();
            $method = $order->payment_method === 'online_gateway'
                ? Payment::METHOD_ONLINE_GATEWAY
                : ($order->payment_method === 'card' ? Payment::METHOD_CARD : Payment::METHOD_CASH);

            if ($order->payment_method === 'yape') {
                $method = Payment::METHOD_YAPE;
            }
            if ($order->payment_method === 'plin') {
                $method = Payment::METHOD_PLIN;
            }

            Payment::create([
                'company_id' => $company->id,
                'order_id' => $order->id,
                'payment_intent_id' => $intent?->id,
                'payment_gateway_id' => $intent?->payment_gateway_id,
                'amount' => $order->total,
                'method' => $method,
                'status' => Payment::STATUS_APPROVED,
                'reference' => 'ref_ord_' . $order->order_number,
                'transaction_id' => $intent ? ('txn_' . $intent->id) : ('EFECTIVO-' . $order->order_number),
                'paid_at' => $order->paid_at,
            ]);
        }
    }
}
