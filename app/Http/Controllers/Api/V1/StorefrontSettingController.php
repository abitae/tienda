<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorefrontSetting\UpsertStorefrontSettingRequest;
use App\Http\Resources\StorefrontSettingResource;
use App\Services\StorefrontSettingService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class StorefrontSettingController extends Controller
{
    public function __construct(private StorefrontSettingService $service) {}

    public function show(): JsonResponse
    {
        return ApiResponse::success(new StorefrontSettingResource($this->service->forUser(request()->user())), 'OK', 200);
    }

    public function upsert(UpsertStorefrontSettingRequest $request): JsonResponse
    {
        $item = $this->service->upsert($request->validated(), $request->user());

        return ApiResponse::success(new StorefrontSettingResource($item), 'Storefront settings updated', 200);
    }
}
