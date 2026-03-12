<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductStock;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public function __construct(
        private CouponService $couponService,
        private InventoryService $inventoryService,
        private ActivityLogService $activityLogService
    ) {}

    public function generateOrderNumber(int $companyId): string
    {
        $prefix = 'ORD-' . date('Y') . '-';
        $last = Order::query()
            ->where('company_id', $companyId)
            ->where('order_number', 'like', $prefix . '%')
            ->orderByDesc('id')
            ->value('order_number');

        if (! $last) {
            return $prefix . '00001';
        }
        $num = (int) substr($last, strlen($prefix));
        return $prefix . str_pad((string) ($num + 1), 5, '0', STR_PAD_LEFT);
    }

    public function list(User $user): LengthAwarePaginator
    {
        $query = Order::query()
            ->forUser($user)
            ->with(['branch', 'customer', 'orderItems']);

        if (request()->filled('status')) {
            $query->byStatus(request()->string('status')->toString());
        }
        if (request()->filled('payment_status')) {
            $query->byPaymentStatus(request()->string('payment_status')->toString());
        }
        if (request()->filled('fulfillment_status')) {
            $query->where('fulfillment_status', request()->string('fulfillment_status'));
        }
        if (request()->filled('branch_id')) {
            $query->byBranch(request()->integer('branch_id'));
        }
        if (request()->filled('customer_id')) {
            $query->byCustomer(request()->integer('customer_id'));
        }
        if (request()->filled('order_number')) {
            $query->where('order_number', 'like', '%' . request()->string('order_number') . '%');
        }
        $query->byDateRange(
            request()->string('from_date')->trim() ?: null,
            request()->string('to_date')->trim() ?: null
        );
        $query->orderByDesc('ordered_at');

        return $query->paginate(request()->integer('per_page', 15));
    }

    public function createFromCart(Cart $cart, array $extra = []): Order
    {
        if ($cart->status !== Cart::STATUS_ACTIVE) {
            throw ValidationException::withMessages(['cart' => ['Cart is not active.']]);
        }

        $cart->load(['items.product', 'coupon', 'branch']);
        if ($cart->items->isEmpty()) {
            throw ValidationException::withMessages(['cart' => ['Cart has no items.']]);
        }

        $companyId = $cart->company_id;
        $branchId = $cart->branch_id ?? $cart->branch?->id;
        if (! $branchId) {
            throw ValidationException::withMessages(['cart' => ['Cart must have a branch to create an order.']]);
        }

        return DB::transaction(function () use ($cart, $extra, $companyId, $branchId) {
            foreach ($cart->items as $item) {
                $product = $item->product;
                if ($cart->branch_id) {
                    $stock = ProductStock::query()
                        ->where('branch_id', $cart->branch_id)
                        ->where('product_id', $product->id)
                        ->first();
                    $available = $stock ? $stock->available_quantity : 0;
                    if (! ($product->allow_backorders ?? false) && $available < $item->quantity) {
                        throw ValidationException::withMessages([
                            'cart' => ["Insufficient stock for product: {$product->name}."],
                        ]);
                    }
                }
            }

            $orderNumber = $this->generateOrderNumber($companyId);
            $order = Order::create([
                'company_id' => $companyId,
                'user_id' => $cart->user_id,
                'customer_id' => $cart->customer_id,
                'branch_id' => $branchId,
                'order_number' => $orderNumber,
                'status' => Order::STATUS_CONFIRMED,
                'payment_status' => Order::PAYMENT_STATUS_PENDING,
                'fulfillment_status' => Order::FULFILLMENT_STATUS_PENDING,
                'currency' => $extra['currency'] ?? 'PEN',
                'subtotal' => 0,
                'tax_total' => 0,
                'discount_total' => 0,
                'shipping_cost' => $extra['shipping_cost'] ?? 0,
                'total' => 0,
                'notes' => $extra['notes'] ?? null,
                'internal_notes' => $extra['internal_notes'] ?? null,
                'shipping_address_text' => $extra['shipping_address_text'] ?? null,
                'billing_address_text' => $extra['billing_address_text'] ?? null,
                'payment_method' => $extra['payment_method'] ?? null,
                'ordered_at' => now(),
            ]);

            $subtotal = 0;
            $taxTotal = 0;
            $discountTotal = 0;

            foreach ($cart->items as $item) {
                $product = $item->product;
                $order->orderItems()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_sku' => $product->sku,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'discount' => $item->discount,
                    'tax' => $item->tax,
                    'subtotal' => $item->subtotal,
                    'total' => $item->total,
                ]);
                $subtotal += $item->subtotal;
                $taxTotal += $item->tax;
                $discountTotal += $item->discount;

                if ($cart->branch_id) {
                    $productStock = ProductStock::query()
                        ->where('branch_id', $cart->branch_id)
                        ->where('product_id', $product->id)
                        ->first();
                    if ($productStock) {
                        $this->inventoryService->adjustStock(
                            $productStock,
                            StockMovement::TYPE_SALE,
                            $item->quantity,
                            "Order {$order->order_number}",
                            $cart->user_id ? \App\Models\User::find($cart->user_id) : null,
                            'order',
                            $order->id
                        );
                    }
                }
            }

            if ($cart->coupon_id) {
                $this->couponService->incrementUsedCount($cart->coupon);
                $discountTotal = (float) $cart->discount_total;
            }

            $total = $subtotal + $taxTotal - $discountTotal + (float) ($order->shipping_cost ?? 0);
            $order->update([
                'subtotal' => $subtotal,
                'tax_total' => $taxTotal,
                'discount_total' => $discountTotal,
                'total' => $total,
            ]);

            $cart->update(['status' => Cart::STATUS_CONVERTED]);
            $this->activityLogService->log($order->company_id, $cart->user_id, 'Order', 'create', Order::class, $order->id, null, ['from_cart_id' => $cart->id]);

            return $order->fresh(['orderItems', 'branch', 'customer']);
        });
    }

    public function update(Order $order, array $data): Order
    {
        if ($order->status === Order::STATUS_CANCELLED) {
            throw ValidationException::withMessages(['order' => ['Cannot update a cancelled order.']]);
        }
        $allowed = ['status', 'payment_status', 'fulfillment_status', 'notes', 'internal_notes'];
        $filtered = array_intersect_key($data, array_flip($allowed));
        if (array_key_exists('status', $filtered) || array_key_exists('payment_status', $filtered) || array_key_exists('fulfillment_status', $filtered)) {
            $old = $order->only(['status', 'payment_status', 'fulfillment_status']);
            $order->update($filtered);
            $order->refresh();
            $this->activityLogService->log($order->company_id, request()->user()?->id, 'Order', 'update', Order::class, $order->id, $old, $order->only(['status', 'payment_status', 'fulfillment_status']));
        } else {
            $order->update($filtered);
        }

        return $order->fresh();
    }

    public function cancel(Order $order, User $user): Order
    {
        if ($order->status === Order::STATUS_CANCELLED) {
            throw ValidationException::withMessages(['order' => ['Order is already cancelled.']]);
        }

        return DB::transaction(function () use ($order, $user) {
            foreach ($order->orderItems as $item) {
                if ($order->branch_id && $item->product_id) {
                    $productStock = ProductStock::query()
                        ->where('branch_id', $order->branch_id)
                        ->where('product_id', $item->product_id)
                        ->first();
                    if ($productStock) {
                        $this->inventoryService->adjustStock(
                            $productStock,
                            StockMovement::TYPE_RETURN,
                            $item->quantity,
                            "Order {$order->order_number} cancelled",
                            $user,
                            'order',
                            $order->id
                        );
                    }
                }
            }

            $oldStatus = $order->status;
            $order->update([
                'status' => Order::STATUS_CANCELLED,
                'cancelled_at' => now(),
                'payment_status' => Order::PAYMENT_STATUS_PENDING,
            ]);
            $this->activityLogService->log($order->company_id, $user->id, 'Order', 'cancel', Order::class, $order->id, ['status' => $oldStatus], ['status' => Order::STATUS_CANCELLED]);

            return $order->fresh();
        });
    }
}
