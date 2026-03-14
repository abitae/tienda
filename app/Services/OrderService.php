<?php

namespace App\Services;

use App\Enums\PaymentIntentStatus;
use App\Models\Cart;
use App\Models\Order;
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
        private ActivityLogService $activityLogService,
        private SalesNoteService $salesNoteService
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

    public function list(User $user, array $filters = []): LengthAwarePaginator
    {
        $status = $this->nullableString($filters['status'] ?? null);
        $paymentStatus = $this->nullableString($filters['payment_status'] ?? null);
        $fulfillmentStatus = $this->nullableString($filters['fulfillment_status'] ?? null);
        $branchId = $this->nullableInt($filters['branch_id'] ?? null);
        $customerId = $this->nullableInt($filters['customer_id'] ?? null);
        $orderNumber = $this->nullableString($filters['order_number'] ?? null);
        $fromDate = $this->nullableString($filters['from_date'] ?? null);
        $toDate = $this->nullableString($filters['to_date'] ?? null);
        $perPage = $this->nullableInt($filters['per_page'] ?? null) ?? 15;

        $query = Order::query()
            ->forUser($user)
            ->with(['branch', 'customer', 'orderItems', 'salesNote', 'electronicDocuments', 'shipmentGuides', 'paymentIntents.paymentGateway']);

        if ($status !== null) {
            $query->byStatus($status);
        }
        if ($paymentStatus !== null) {
            $query->byPaymentStatus($paymentStatus);
        }
        if ($fulfillmentStatus !== null) {
            $query->where('fulfillment_status', $fulfillmentStatus);
        }
        if ($branchId !== null) {
            $query->byBranch($branchId);
        }
        if ($customerId !== null) {
            $query->byCustomer($customerId);
        }
        if ($orderNumber !== null) {
            $query->where('order_number', 'like', '%' . $orderNumber . '%');
        }

        $query->byDateRange($fromDate, $toDate);
        $query->orderByDesc('ordered_at');

        return $query->paginate($perPage);
    }

    public function createFromCart(Cart $cart, array $extra = []): Order
    {
        return $this->createOrderFromCart($cart, $extra, true);
    }

    public function createPendingPaymentFromCart(Cart $cart, array $extra = []): Order
    {
        return $this->createOrderFromCart($cart, $extra, false);
    }

    public function confirmPendingPaymentOrder(Order $order): Order
    {
        if ($order->status !== Order::STATUS_PENDING_PAYMENT) {
            return $order->fresh(['orderItems', 'branch', 'customer', 'salesNote']);
        }

        return DB::transaction(function () use ($order) {
            $order->loadMissing(['orderItems.product']);
            $this->ensureOrderItemsHaveStock($order);

            foreach ($order->orderItems as $item) {
                if (! $order->branch_id || ! $item->product_id) {
                    continue;
                }

                $productStock = ProductStock::query()
                    ->where('branch_id', $order->branch_id)
                    ->where('product_id', $item->product_id)
                    ->first();

                if ($productStock) {
                    $this->inventoryService->adjustStock(
                        $productStock,
                        StockMovement::TYPE_SALE,
                        $item->quantity,
                        "Order {$order->order_number} paid",
                        $order->user_id ? User::find($order->user_id) : null,
                        'order',
                        $order->id
                    );
                }
            }

            $oldStatus = $order->status;
            $order->update([
                'status' => Order::STATUS_CONFIRMED,
                'fulfillment_status' => Order::FULFILLMENT_STATUS_PENDING,
            ]);

            $this->activityLogService->log(
                $order->company_id,
                $order->user_id,
                'Order',
                'confirm_after_payment',
                Order::class,
                $order->id,
                ['status' => $oldStatus],
                ['status' => Order::STATUS_CONFIRMED]
            );

            return $order->fresh(['orderItems', 'branch', 'customer', 'salesNote']);
        });
    }

    public function expirePendingPaymentOrders(): int
    {
        $orders = Order::query()
            ->where('status', Order::STATUS_PENDING_PAYMENT)
            ->where('ordered_at', '<=', now()->subDay())
            ->get();

        foreach ($orders as $order) {
            DB::transaction(function () use ($order) {
                $order->paymentIntents()
                    ->whereIn('status', [PaymentIntentStatus::PENDING, PaymentIntentStatus::PROCESSING])
                    ->update([
                        'status' => PaymentIntentStatus::EXPIRED,
                        'expires_at' => now(),
                    ]);

                $oldStatus = $order->status;
                $order->update([
                    'status' => Order::STATUS_CANCELLED,
                    'cancelled_at' => now(),
                    'payment_status' => Order::PAYMENT_STATUS_PENDING,
                ]);

                $this->activityLogService->log(
                    $order->company_id,
                    null,
                    'Order',
                    'expire_pending_payment',
                    Order::class,
                    $order->id,
                    ['status' => $oldStatus],
                    ['status' => Order::STATUS_CANCELLED]
                );
            });
        }

        return $orders->count();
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

    public function cancel(Order $order, ?User $user = null): Order
    {
        if ($order->status === Order::STATUS_CANCELLED) {
            throw ValidationException::withMessages(['order' => ['Order is already cancelled.']]);
        }

        return DB::transaction(function () use ($order, $user) {
            $shouldReturnStock = in_array($order->status, [
                Order::STATUS_CONFIRMED,
                Order::STATUS_PROCESSING,
                Order::STATUS_SHIPPED,
                Order::STATUS_DELIVERED,
            ], true);

            if ($shouldReturnStock) {
                foreach ($order->orderItems as $item) {
                    if (! $order->branch_id || ! $item->product_id) {
                        continue;
                    }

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

            $order->paymentIntents()
                ->whereIn('status', [PaymentIntentStatus::PENDING, PaymentIntentStatus::PROCESSING])
                ->update([
                    'status' => PaymentIntentStatus::CANCELLED,
                    'cancelled_at' => now(),
                ]);

            $oldStatus = $order->status;
            $order->update([
                'status' => Order::STATUS_CANCELLED,
                'cancelled_at' => now(),
                'payment_status' => Order::PAYMENT_STATUS_PENDING,
            ]);

            $this->activityLogService->log($order->company_id, $user?->id, 'Order', 'cancel', Order::class, $order->id, ['status' => $oldStatus], ['status' => Order::STATUS_CANCELLED]);
            $this->salesNoteService->syncStatus($order->fresh());

            return $order->fresh();
        });
    }

    private function createOrderFromCart(Cart $cart, array $extra, bool $confirmImmediately): Order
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

        return DB::transaction(function () use ($cart, $extra, $companyId, $branchId, $confirmImmediately) {
            foreach ($cart->items as $item) {
                $product = $item->product;
                if (! ($product->track_stock ?? false)) {
                    continue;
                }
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

            $order = Order::create([
                'company_id' => $companyId,
                'user_id' => $cart->user_id,
                'customer_id' => $cart->customer_id,
                'branch_id' => $branchId,
                'order_number' => $this->generateOrderNumber($companyId),
                'status' => $confirmImmediately ? Order::STATUS_CONFIRMED : Order::STATUS_PENDING_PAYMENT,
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
                'receipt_type' => $extra['receipt_type'] ?? \App\Enums\ReceiptType::SALES_NOTE_ONLY,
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

                if ($confirmImmediately && $cart->branch_id) {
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
                            $cart->user_id ? User::find($cart->user_id) : null,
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

            if ($confirmImmediately) {
                $this->salesNoteService->createForOrder($order->fresh(['orderItems', 'customer', 'branch', 'company']));
            }

            return $order->fresh(['orderItems', 'branch', 'customer', 'salesNote']);
        });
    }

    private function ensureOrderItemsHaveStock(Order $order): void
    {
        foreach ($order->orderItems as $item) {
            if (! $order->branch_id || ! $item->product_id || ! $item->product) {
                continue;
            }

            if (! ($item->product->track_stock ?? false)) {
                continue;
            }

            $stock = ProductStock::query()
                ->where('branch_id', $order->branch_id)
                ->where('product_id', $item->product_id)
                ->first();
            $available = $stock ? $stock->available_quantity : 0;

            if (! ($item->product->allow_backorders ?? false) && $available < $item->quantity) {
                throw ValidationException::withMessages([
                    'order' => ["Insufficient stock for product: {$item->product_name}."],
                ]);
            }
        }
    }

    private function nullableString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $normalized = trim((string) $value);

        return $normalized === '' ? null : $normalized;
    }

    private function nullableInt(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (int) $value;
    }
}
