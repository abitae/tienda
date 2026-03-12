<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Coupon\StoreCouponRequest;
use App\Http\Requests\Coupon\UpdateCouponRequest;
use App\Http\Requests\Coupon\ValidateCouponRequest;
use App\Http\Resources\CouponResource;
use App\Models\Coupon;
use App\Services\CouponService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class CouponController extends Controller
{
    public function __construct(
        private CouponService $couponService
    ) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Coupon::class);
        $result = $this->couponService->list(request()->user());

        return ApiResponse::success(CouponResource::collection($result), 'OK', 200);
    }

    public function store(StoreCouponRequest $request): JsonResponse
    {
        $coupon = $this->couponService->store($request->validated(), $request->user());

        return ApiResponse::success(new CouponResource($coupon), 'Coupon created', 201);
    }

    public function show(Coupon $coupon): JsonResponse
    {
        $this->authorize('view', $coupon);

        return ApiResponse::success(new CouponResource($coupon), 'OK', 200);
    }

    public function update(UpdateCouponRequest $request, Coupon $coupon): JsonResponse
    {
        $this->authorize('update', $coupon);
        $coupon = $this->couponService->update($coupon, $request->validated());

        return ApiResponse::success(new CouponResource($coupon), 'Coupon updated', 200);
    }

    public function destroy(Coupon $coupon): JsonResponse
    {
        $this->authorize('delete', $coupon);
        $this->couponService->destroy($coupon);

        return ApiResponse::success(null, 'Coupon deleted', 200);
    }

    public function validateCoupon(ValidateCouponRequest $request): JsonResponse
    {
        $companyId = $request->user()->company_id;
        if ($companyId === null) {
            return ApiResponse::error('Cannot validate coupon without company context.', [], 400);
        }
        $total = $request->input('cart_total') ?? $request->input('order_total') ?? 0;

        try {
            $result = $this->couponService->validate(
                $request->input('code'),
                $companyId,
                (float) $total
            );
        } catch (ValidationException $e) {
            return ApiResponse::validationError($e->errors(), $e->getMessage());
        }

        return ApiResponse::success([
            'valid' => true,
            'coupon' => new CouponResource($result['coupon']),
            'discount_amount' => $result['discount_amount'],
        ], 'Coupon is valid', 200);
    }
}
