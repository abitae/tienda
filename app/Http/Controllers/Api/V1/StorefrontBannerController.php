<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorefrontBanner\StoreStorefrontBannerRequest;
use App\Http\Requests\StorefrontBanner\UpdateStorefrontBannerRequest;
use App\Http\Resources\StorefrontBannerResource;
use App\Models\StorefrontBanner;
use App\Support\ApiResponse;
use App\Support\CompanyContext;
use Illuminate\Http\JsonResponse;

class StorefrontBannerController extends Controller
{
    public function index(): JsonResponse
    {
        $companyId = CompanyContext::resolveCompanyId(request()->user(), request()->integer('company_id'));

        $items = StorefrontBanner::query()
            ->forCompany($companyId)
            ->orderBy('section_key')
            ->orderBy('sort_order')
            ->paginate(request()->integer('per_page', 15));

        return ApiResponse::success(StorefrontBannerResource::collection($items), 'OK', 200);
    }

    public function store(StoreStorefrontBannerRequest $request): JsonResponse
    {
        $companyId = CompanyContext::resolveCompanyId($request->user(), $request->input('company_id'));
        $banner = StorefrontBanner::create([...$request->validated(), 'company_id' => $companyId]);

        return ApiResponse::success(new StorefrontBannerResource($banner), 'Banner created', 201);
    }

    public function show(StorefrontBanner $storefrontBanner): JsonResponse
    {
        return ApiResponse::success(new StorefrontBannerResource($storefrontBanner), 'OK', 200);
    }

    public function update(UpdateStorefrontBannerRequest $request, StorefrontBanner $storefrontBanner): JsonResponse
    {
        $storefrontBanner->update($request->validated());

        return ApiResponse::success(new StorefrontBannerResource($storefrontBanner->fresh()), 'Banner updated', 200);
    }

    public function destroy(StorefrontBanner $storefrontBanner): JsonResponse
    {
        $storefrontBanner->delete();

        return ApiResponse::success(null, 'Banner deleted', 200);
    }
}
