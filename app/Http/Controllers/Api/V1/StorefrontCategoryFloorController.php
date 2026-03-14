<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorefrontCategoryFloor\StoreStorefrontCategoryFloorRequest;
use App\Http\Requests\StorefrontCategoryFloor\UpdateStorefrontCategoryFloorRequest;
use App\Http\Resources\StorefrontCategoryFloorResource;
use App\Models\StorefrontCategoryFloor;
use App\Services\StorefrontCategoryFloorService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class StorefrontCategoryFloorController extends Controller
{
    public function __construct(private StorefrontCategoryFloorService $service) {}

    public function index(): JsonResponse
    {
        return ApiResponse::success(StorefrontCategoryFloorResource::collection($this->service->list(request()->user())), 'OK', 200);
    }

    public function store(StoreStorefrontCategoryFloorRequest $request): JsonResponse
    {
        $item = $this->service->store($request->validated(), $request->user());

        return ApiResponse::success(new StorefrontCategoryFloorResource($item), 'Floor created', 201);
    }

    public function show(StorefrontCategoryFloor $storefrontCategoryFloor): JsonResponse
    {
        return ApiResponse::success(new StorefrontCategoryFloorResource($storefrontCategoryFloor->load(['category', 'banner'])), 'OK', 200);
    }

    public function update(UpdateStorefrontCategoryFloorRequest $request, StorefrontCategoryFloor $storefrontCategoryFloor): JsonResponse
    {
        $item = $this->service->update($storefrontCategoryFloor, $request->validated());

        return ApiResponse::success(new StorefrontCategoryFloorResource($item), 'Floor updated', 200);
    }

    public function destroy(StorefrontCategoryFloor $storefrontCategoryFloor): JsonResponse
    {
        $this->service->destroy($storefrontCategoryFloor);

        return ApiResponse::success(null, 'Floor deleted', 200);
    }
}
