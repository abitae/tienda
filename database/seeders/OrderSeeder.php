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

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $branch = Branch::where('company_id', $company->id)->where('code', 'MAIN')->first();
        $user = User::where('company_id', $company->id)->first();
        $customer = Customer::where('company_id', $company->id)->where('document_number', '10123456789')->first();
        $shippingAddress = $customer
            ? Address::where('company_id', $company->id)->where('customer_id', $customer->id)->where('type', Address::TYPE_SHIPPING)->first()
            : null;
        $products = Product::where('company_id', $company->id)->take(3)->get();

        if (! $branch || $products->isEmpty()) {
            return;
        }

        $ordersData = [
            [
                'order_number' => 'ORD-00001',
                'status' => Order::STATUS_CONFIRMED,
                'payment_status' => Order::PAYMENT_STATUS_PAID,
                'fulfillment_status' => Order::FULFILLMENT_STATUS_PROCESSING,
                'payment_method' => 'online_gateway',
                'ordered_at' => now()->subDays(2),
                'paid_at' => now()->subDays(2),
            ],
            [
                'order_number' => 'ORD-00002',
                'status' => Order::STATUS_PENDING,
                'payment_status' => Order::PAYMENT_STATUS_PENDING,
                'fulfillment_status' => Order::FULFILLMENT_STATUS_PENDING,
                'payment_method' => null,
                'ordered_at' => now()->subDay(),
                'paid_at' => null,
            ],
            [
                'order_number' => 'ORD-00003',
                'status' => Order::STATUS_DELIVERED,
                'payment_status' => Order::PAYMENT_STATUS_PAID,
                'fulfillment_status' => Order::FULFILLMENT_STATUS_DELIVERED,
                'payment_method' => 'cash',
                'ordered_at' => now()->subDays(5),
                'paid_at' => now()->subDays(5),
            ],
        ];

        $shippingText = $shippingAddress
            ? implode(', ', array_filter([
                $shippingAddress->address_line_1,
                $shippingAddress->district,
                $shippingAddress->city,
                $shippingAddress->country,
            ]))
            : 'Av. Larco 123, Miraflores, Lima, Peru';

        foreach ($ordersData as $data) {
            $order = Order::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'order_number' => $data['order_number'],
                ],
                [
                    'user_id' => $user?->id,
                    'customer_id' => $customer?->id,
                    'branch_id' => $branch->id,
                    'status' => $data['status'],
                    'payment_status' => $data['payment_status'],
                    'fulfillment_status' => $data['fulfillment_status'],
                    'currency' => 'PEN',
                    'subtotal' => 0,
                    'tax_total' => 0,
                    'discount_total' => 0,
                    'shipping_cost' => 0,
                    'total' => 0,
                    'shipping_address_text' => $shippingText,
                    'billing_address_text' => $shippingText,
                    'payment_method' => $data['payment_method'],
                    'ordered_at' => $data['ordered_at'],
                    'paid_at' => $data['paid_at'],
                ]
            );

            if ($order->orderItems()->count() > 0) {
                continue;
            }

            $subtotal = 0;
            $taxTotal = 0;
            foreach ($products->take(2) as $i => $product) {
                $qty = $i + 1;
                $unitPrice = (float) $product->sale_price ?: (float) $product->price;
                $lineSubtotal = $unitPrice * $qty;
                $tax = $product->tax_rate ? round($lineSubtotal * ($product->tax_rate / 100), 2) : 0;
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

            $order->update([
                'subtotal' => $subtotal,
                'tax_total' => $taxTotal,
                'total' => $subtotal + $taxTotal,
            ]);
        }
    }
}
