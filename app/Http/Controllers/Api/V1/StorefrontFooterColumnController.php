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

class StorefrontFooterColumnController extends Controller
{
    public function __construct(private StorefrontFeatureGroupService $service) {}

    public function index(): JsonResponse
    {
        return ApiResponse::success(StorefrontFeatureGroupResource::collection($this->service->list(request()->user(), 'footer_column')), 'OK', 200);
    }

    public function store(StoreStorefrontFeatureGroupRequest $request): JsonResponse
    {
        $payload = array_merge($request->validated(), ['group_type' => 'footer_column']);
        $item = $this->service->store($payload, $request->user());

        return ApiResponse::success(new StorefrontFeatureGroupResource($item), 'Footer column created', 201);
    }

    public function show(StorefrontFeatureGroup $storefrontFooterColumn): JsonResponse
    {
        return ApiResponse::success(new StorefrontFeatureGroupResource($storefrontFooterColumn->load('items')), 'OK', 200);
    }

    public function update(UpdateStorefrontFeatureGroupRequest $request, StorefrontFeatureGroup $storefrontFooterColumn): JsonResponse
    {
        $payload = array_merge($request->validated(), ['group_type' => 'footer_column']);
        $item = $this->service->update($storefrontFooterColumn, $payload);

        return ApiResponse::success(new StorefrontFeatureGroupResource($item), 'Footer column updated', 200);
    }

    public function destroy(StorefrontFeatureGroup $storefrontFooterColumn): JsonResponse
    {
        $this->service->destroy($storefrontFooterColumn);

        return ApiResponse::success(null, 'Footer column deleted', 200);
    }
}
