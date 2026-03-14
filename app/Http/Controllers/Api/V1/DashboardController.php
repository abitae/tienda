<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Dashboard\DashboardSummaryRequest;
use App\Http\Resources\OrderResource;
use App\Services\DashboardService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(
        private DashboardService $dashboardService
    ) {}

    public function summary(DashboardSummaryRequest $request): JsonResponse
    {
        $data = $this->dashboardService->summary(
            $request->user(),
            $request->validated(),
        );
        $data['recent_orders'] = OrderResource::collection($data['recent_orders'])->resolve();

        return ApiResponse::success($data, 'OK', 200);
    }
}
