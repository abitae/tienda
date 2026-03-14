<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Brand\StoreBrandRequest;
use App\Http\Requests\Brand\UpdateBrandRequest;
use App\Http\Resources\BrandResource;
use App\Models\Brand;
use App\Services\BrandService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class BrandController extends Controller
{
    public function __construct(private BrandService $brandService) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Brand::class);

        return ApiResponse::success(BrandResource::collection($this->brandService->list(request()->user())), 'OK', 200);
    }

    public function store(StoreBrandRequest $request): JsonResponse
    {
        $brand = $this->brandService->store($request->validated(), $request->user());

        return ApiResponse::success(new BrandResource($brand), 'Brand created', 201);
    }

    public function show(Brand $brand): JsonResponse
    {
        $this->authorize('view', $brand);

        return ApiResponse::success(new BrandResource($brand), 'OK', 200);
    }

    public function update(UpdateBrandRequest $request, Brand $brand): JsonResponse
    {
        $brand = $this->brandService->update($brand, $request->validated());

        return ApiResponse::success(new BrandResource($brand), 'Brand updated', 200);
    }

    public function destroy(Brand $brand): JsonResponse
    {
        $this->authorize('delete', $brand);
        $this->brandService->destroy($brand);

        return ApiResponse::success(null, 'Brand deleted', 200);
    }
}
