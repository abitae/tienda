<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CartService
{
    public function __construct(
        private CouponService $couponService,
        private ActivityLogService $activityLogService
    ) {}

    public function getOrCreateCurrentCart(User $user, ?string $sessionId = null, ?int $branchId = null): Cart
    {
        $companyId = $user->company_id;
        if ($companyId === null && $branchId !== null) {
            $branch = \App\Models\Branch::find($branchId);
            $companyId = $branch?->company_id;
        }
        if ($companyId === null) {
            throw ValidationException::withMessages(['company' => ['Cannot determine company for cart.']]);
        }

        $cart = Cart::query()
            ->where('company_id', $companyId)
            ->where('status', Cart::STATUS_ACTIVE)
            ->where(function ($q) use ($user, $sessionId) {
                $q->where('user_id', $user->id);
                if ($sessionId !== null && $sessionId !== '') {
                    $q->orWhere('session_id', $sessionId);
                }
            })
            ->with(['items.product'])
            ->first();

        if (! $cart) {
            $cart = Cart::create([
                'company_id' => $companyId,
                'user_id' => $user->id,
                'branch_id' => $branchId,
                'session_id' => $sessionId,
                'status' => Cart::STATUS_ACTIVE,
            ]);
            $cart->load('items.product');
        } elseif ($branchId !== null && $cart->branch_id !== $branchId) {
            $cart->update(['branch_id' => $branchId]);
        }

        return $cart;
    }

    public function addItem(Cart $cart, int $productId, int $quantity, User $user): Cart
    {
        $product = Product::query()
            ->where('id', $productId)
            ->where('company_id', $cart->company_id)
            ->active()
            ->published()
            ->firstOrFail();

        if ($quantity < 1) {
            throw ValidationException::withMessages(['quantity' => ['Quantity must be at least 1.']]);
        }

        if ($cart->branch_id) {
            $this->ensureStockAvailable($cart->branch_id, $productId, $quantity, $product);
        }

        $existing = $cart->items()->where('product_id', $productId)->first();
        if ($existing) {
            $newQty = $existing->quantity + $quantity;
            if ($cart->branch_id) {
                $this->ensureStockAvailable($cart->branch_id, $productId, $newQty, $product);
            }
            return $this->updateItem($existing, $newQty);
        }

        $unitPrice = $product->sale_price ?? $product->price;
        $taxRate = (float) ($product->tax_rate ?? 0);
        $subtotal = round($quantity * $unitPrice, 2);
        $tax = round($subtotal * $taxRate / 100, 2);
        $total = round($subtotal + $tax, 2);

        $cart->items()->create([
            'product_id' => $productId,
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'discount' => 0,
            'tax' => $tax,
            'subtotal' => $subtotal,
            'total' => $total,
        ]);

        $this->recalculateCart($cart->fresh(['items.product']));

        return $cart->fresh(['items.product', 'coupon']);
    }

    public function updateItem(CartItem $item, int $quantity): Cart
    {
        $cart = $item->cart;
        if ($cart->status !== Cart::STATUS_ACTIVE) {
            throw ValidationException::withMessages(['cart' => ['Cart is not active.']]);
        }
        if ($quantity < 1) {
            $item->delete();
            $this->recalculateCart($cart->fresh('items'));

            return $cart->fresh(['items.product', 'coupon']);
        }

        $product = $item->product;
        if ($cart->branch_id) {
            $this->ensureStockAvailable($cart->branch_id, $product->id, $quantity, $product);
        }

        $unitPrice = $product->sale_price ?? $product->price;
        $taxRate = (float) ($product->tax_rate ?? 0);
        $subtotal = round($quantity * $unitPrice, 2);
        $tax = round($subtotal * $taxRate / 100, 2);
        $total = round($subtotal + $tax, 2);

        $item->update([
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'tax' => $tax,
            'subtotal' => $subtotal,
            'total' => $total,
        ]);

        $this->recalculateCart($cart->fresh('items'));

        return $cart->fresh(['items.product', 'coupon']);
    }

    public function removeItem(CartItem $item): Cart
    {
        $cart = $item->cart;
        $item->delete();
        $this->recalculateCart($cart->fresh('items'));

        return $cart->fresh(['items.product', 'coupon']);
    }

    public function clear(Cart $cart): Cart
    {
        $cart->items()->delete();
        $cart->update([
            'coupon_id' => null,
            'subtotal' => 0,
            'tax_total' => 0,
            'discount_total' => 0,
            'total' => 0,
        ]);
        $this->activityLogService->log($cart->company_id, request()->user()?->id, 'Cart', 'clear', Cart::class, $cart->id, null, ['cleared' => true]);

        return $cart->fresh(['items.product', 'coupon']);
    }

    public function recalculateCart(Cart $cart): void
    {
        $cart->load('items');
        $subtotal = $cart->items->sum('subtotal');
        $taxTotal = $cart->items->sum('tax');
        $discountTotal = 0;

        if ($cart->coupon_id) {
            $coupon = $cart->coupon;
            $discountTotal = $this->couponService->applyDiscount($coupon, (float) $subtotal);
        }

        $cart->update([
            'subtotal' => $subtotal,
            'tax_total' => $taxTotal,
            'discount_total' => $discountTotal,
            'total' => max(0, $subtotal + $taxTotal - $discountTotal),
        ]);
    }

    public function applyCoupon(Cart $cart, string $code): Cart
    {
        $result = $this->couponService->validate($code, $cart->company_id, (float) $cart->subtotal);
        $cart->update(['coupon_id' => $result['coupon']->id]);
        $this->recalculateCart($cart->fresh('items'));

        return $cart->fresh(['items.product', 'coupon']);
    }

    private function ensureStockAvailable(int $branchId, int $productId, int $quantity, Product $product): void
    {
        if ($product->allow_backorders ?? false) {
            return;
        }
        $stock = ProductStock::query()
            ->where('branch_id', $branchId)
            ->where('product_id', $productId)
            ->first();
        if (! $stock || $stock->available_quantity < $quantity) {
            throw ValidationException::withMessages([
                'quantity' => ['Insufficient stock for this product in the selected branch.'],
            ]);
        }
    }
}
