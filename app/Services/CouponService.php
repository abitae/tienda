<?php

namespace App\Services;

use App\Models\Coupon;
use App\Models\User;
use App\Support\CompanyContext;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Validation\ValidationException;

class CouponService
{
    public function __construct(
        private ActivityLogService $activityLogService
    ) {}

    public function list(User $user): LengthAwarePaginator
    {
        return Coupon::query()
            ->forUser($user)
            ->orderBy('code')
            ->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): Coupon
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);

        $coupon = Coupon::create($data);
        $this->activityLogService->log($coupon->company_id, $user->id, 'Coupon', 'create', Coupon::class, $coupon->id, null, $coupon->toArray());

        return $coupon;
    }

    public function update(Coupon $coupon, array $data): Coupon
    {
        $old = $coupon->toArray();
        $coupon->update($data);
        $coupon->refresh();
        $this->activityLogService->log($coupon->company_id, request()->user()?->id, 'Coupon', 'update', Coupon::class, $coupon->id, $old, $coupon->toArray());

        return $coupon->fresh();
    }

    public function destroy(Coupon $coupon): void
    {
        $old = $coupon->toArray();
        $coupon->delete();
        $this->activityLogService->log($coupon->company_id, request()->user()?->id, 'Coupon', 'delete', Coupon::class, $coupon->id, $old, null);
    }

    /**
     * Valida el cupón y opcionalmente el monto mínimo. No incrementa used_count.
     *
     * @param  float|null  $orderOrCartTotal  Subtotal del carrito o pedido para min_order_amount
     * @return array{valid: bool, coupon: Coupon, discount_amount: float}
     */
    public function validate(string $code, int $companyId, ?float $orderOrCartTotal = null): array
    {
        $coupon = Coupon::query()
            ->where('company_id', $companyId)
            ->where('code', $code)
            ->first();

        if (! $coupon) {
            throw ValidationException::withMessages(['code' => ['The coupon code is invalid.']]);
        }

        if (! $coupon->is_active) {
            throw ValidationException::withMessages(['code' => ['The coupon is not active.']]);
        }

        if ($coupon->starts_at && $coupon->starts_at->isFuture()) {
            throw ValidationException::withMessages(['code' => ['The coupon is not yet valid.']]);
        }

        if ($coupon->ends_at && $coupon->ends_at->isPast()) {
            throw ValidationException::withMessages(['code' => ['The coupon has expired.']]);
        }

        if ($coupon->usage_limit !== null && $coupon->used_count >= $coupon->usage_limit) {
            throw ValidationException::withMessages(['code' => ['The coupon has reached its usage limit.']]);
        }

        if ($orderOrCartTotal !== null && $coupon->min_order_amount !== null && (float) $coupon->min_order_amount > $orderOrCartTotal) {
            throw ValidationException::withMessages(['code' => ['The minimum order amount for this coupon has not been reached.']]);
        }

        $discountAmount = $this->applyDiscount($coupon, $orderOrCartTotal ?? 0);

        return [
            'valid' => true,
            'coupon' => $coupon,
            'discount_amount' => $discountAmount,
        ];
    }

    /**
     * Calcula el monto de descuento para un subtotal (fixed o percentage; cap por max_discount_amount).
     */
    public function applyDiscount(Coupon $coupon, float $subtotal): float
    {
        if ($coupon->type === Coupon::TYPE_FIXED) {
            $discount = (float) $coupon->value;
        } else {
            $discount = $subtotal * ((float) $coupon->value / 100);
        }

        if ($coupon->max_discount_amount !== null) {
            $discount = min($discount, (float) $coupon->max_discount_amount);
        }

        return round(max(0, $discount), 2);
    }

    public function incrementUsedCount(Coupon $coupon): void
    {
        $coupon->increment('used_count');
    }
}
