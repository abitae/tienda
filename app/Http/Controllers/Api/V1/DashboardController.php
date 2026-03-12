<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Services\DashboardService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(
        private DashboardService $dashboardService
    ) {}

    public function summary(Request $request): JsonResponse
    {
        $this->authorize('viewDashboard');
        $data = $this->dashboardService->summary(
            $request->user(),
            $request->integer('branch_id') ?: null,
            $request->string('from_date')->trim() ?: null,
            $request->string('to_date')->trim() ?: null
        );
        $data['recent_orders'] = OrderResource::collection($data['recent_orders'])->resolve();

        return ApiResponse::success($data, 'OK', 200);
    }
}
