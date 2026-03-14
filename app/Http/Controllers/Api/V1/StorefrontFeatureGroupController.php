<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorefrontFeatureGroup\StoreStorefrontFeatureGroupRequest;
use App\Http\Requests\StorefrontFeatureGroup\UpdateStorefrontFeatureGroupRequest;
use App\Http\Resources\StorefrontFeatureGroupResource;
use App\Models\StorefrontFeatureGroup;
use App\Services\StorefrontFeatureGroupService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class StorefrontFeatureGroupController extends Controller
{
    public function __construct(private StorefrontFeatureGroupService $service) {}

    public function index(): JsonResponse
    {
        $groupType = request()->string('group_type')->toString() ?: null;

        return ApiResponse::success(StorefrontFeatureGroupResource::collection($this->service->list(request()->user(), $groupType)), 'OK', 200);
    }

    public function store(StoreStorefrontFeatureGroupRequest $request): JsonResponse
    {
        $item = $this->service->store($request->validated(), $request->user());

        return ApiResponse::success(new StorefrontFeatureGroupResource($item), 'Feature group created', 201);
    }

    public function show(StorefrontFeatureGroup $storefrontFeatureGroup): JsonResponse
    {
        return ApiResponse::success(new StorefrontFeatureGroupResource($storefrontFeatureGroup->load('items')), 'OK', 200);
    }

    public function update(UpdateStorefrontFeatureGroupRequest $request, StorefrontFeatureGroup $storefrontFeatureGroup): JsonResponse
    {
        $item = $this->service->update($storefrontFeatureGroup, $request->validated());

        return ApiResponse::success(new StorefrontFeatureGroupResource($item), 'Feature group updated', 200);
    }

    public function destroy(StorefrontFeatureGroup $storefrontFeatureGroup): JsonResponse
    {
        $this->service->destroy($storefrontFeatureGroup);

        return ApiResponse::success(null, 'Feature group deleted', 200);
    }
}
