<?php

namespace Database\Seeders;

use App\Models\Address;
use App\Models\Branch;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $branches = Branch::where('company_id', $company->id)->get();
        $user = User::where('company_id', $company->id)->first();
        $customers = Customer::where('company_id', $company->id)->get();
        $products = Product::where('company_id', $company->id)->get();

        if ($branches->isEmpty() || $products->isEmpty()) {
            return;
        }

        $statuses = [
            Order::STATUS_PENDING,
            Order::STATUS_CONFIRMED,
            Order::STATUS_CONFIRMED,
            Order::STATUS_PROCESSING,
            Order::STATUS_PROCESSING,
            Order::STATUS_SHIPPED,
            Order::STATUS_SHIPPED,
            Order::STATUS_DELIVERED,
            Order::STATUS_DELIVERED,
            Order::STATUS_DELIVERED,
            Order::STATUS_CANCELLED,
        ];

        $paymentStatuses = [
            Order::PAYMENT_STATUS_PENDING,
            Order::PAYMENT_STATUS_PENDING,
            Order::PAYMENT_STATUS_PAID,
            Order::PAYMENT_STATUS_PAID,
            Order::PAYMENT_STATUS_PAID,
            Order::PAYMENT_STATUS_PAID,
        ];

        $fulfillmentStatuses = [
            Order::FULFILLMENT_STATUS_PENDING,
            Order::FULFILLMENT_STATUS_PENDING,
            Order::FULFILLMENT_STATUS_PROCESSING,
            Order::FULFILLMENT_STATUS_PROCESSING,
            Order::FULFILLMENT_STATUS_SHIPPED,
            Order::FULFILLMENT_STATUS_DELIVERED,
            Order::FULFILLMENT_STATUS_DELIVERED,
        ];

        $paymentMethods = ['cash', 'card', 'online_gateway', 'yape', 'plin', null];

        $maxOrderNumber = (int) (Order::where('company_id', $company->id)->max(DB::raw("CAST(SUBSTRING(order_number, 6) AS UNSIGNED)")) ?? 0);

        for ($n = 1; $n <= 80; $n++) {
            $orderNum = $maxOrderNumber + $n;
            $orderNumber = 'ORD-' . str_pad((string) $orderNum, 5, '0', STR_PAD_LEFT);

            $branch = $branches->random();
            $customer = $customers->random();
            $shippingAddress = Address::where('company_id', $company->id)->where('customer_id', $customer->id)->where('type', Address::TYPE_SHIPPING)->first();
            $addressText = $shippingAddress
                ? implode(', ', array_filter([
                    $shippingAddress->address_line_1,
                    $shippingAddress->district,
                    $shippingAddress->city,
                    $shippingAddress->country,
                ]))
                : 'Av. Larco 123, Miraflores, Lima, Peru';

            $status = $statuses[array_rand($statuses)];
            $paymentStatus = $status === Order::STATUS_CANCELLED ? Order::PAYMENT_STATUS_PENDING : $paymentStatuses[array_rand($paymentStatuses)];
            $fulfillment = $status === Order::STATUS_PENDING ? Order::FULFILLMENT_STATUS_PENDING : $fulfillmentStatuses[array_rand($fulfillmentStatuses)];
            $paymentMethod = $paymentStatus === Order::PAYMENT_STATUS_PAID ? $paymentMethods[array_rand(array_slice($paymentMethods, 0, 5))] : null;

            $orderedAt = now()->subDays(rand(0, 60))->subHours(rand(0, 23));
            $paidAt = $paymentStatus === Order::PAYMENT_STATUS_PAID ? $orderedAt->copy()->addMinutes(rand(5, 60)) : null;

            $order = Order::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'order_number' => $orderNumber,
                ],
                [
                    'user_id' => $user?->id,
                    'customer_id' => $customer->id,
                    'branch_id' => $branch->id,
                    'status' => $status,
                    'payment_status' => $paymentStatus,
                    'fulfillment_status' => $fulfillment,
                    'currency' => 'PEN',
                    'subtotal' => 0,
                    'tax_total' => 0,
                    'discount_total' => 0,
                    'shipping_cost' => 0,
                    'total' => 0,
                    'shipping_address_text' => $addressText,
                    'billing_address_text' => $addressText,
                    'payment_method' => $paymentMethod,
                    'ordered_at' => $orderedAt,
                    'paid_at' => $paidAt,
                ]
            );

            if ($order->orderItems()->count() > 0) {
                continue;
            }

            $orderProducts = $products->random(min(rand(1, 5), $products->count()));
            $subtotal = 0.0;
            $taxTotal = 0.0;

            foreach ($orderProducts as $product) {
                $qty = rand(1, 3);
                $unitPrice = (float) ($product->sale_price ?: $product->price);
                $lineSubtotal = round($unitPrice * $qty, 2);
                $taxRate = (float) ($product->tax_rate ?? 0);
                $tax = round($lineSubtotal * ($taxRate / 100), 2);
                $lineTotal = $lineSubtotal + $tax;

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_sku' => $product->sku,
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                    'discount' => 0,
                    'tax' => $tax,
                    'subtotal' => $lineSubtotal,
                    'total' => $lineTotal,
                ]);

                $subtotal += $lineSubtotal;
                $taxTotal += $tax;
            }

            $discountTotal = 0.0;
            if (rand(1, 100) <= 25) {
                $discountTotal = min(round($subtotal * 0.10, 2), 50);
            }

            $total = $subtotal + $taxTotal - $discountTotal;

            $order->update([
                'subtotal' => $subtotal,
                'tax_total' => $taxTotal,
                'discount_total' => $discountTotal,
                'total' => max(0, round($total, 2)),
            ]);
        }
    }
}
