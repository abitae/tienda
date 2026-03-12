<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function __construct(
        private ReportService $reportService
    ) {}

    public function sales(Request $request): JsonResponse
    {
        $this->authorize('viewReports');
        $result = $this->reportService->sales(
            $request->user(),
            $request->string('from_date')->trim() ?: null,
            $request->string('to_date')->trim() ?: null,
            $request->integer('branch_id') ?: null,
            $request->string('payment_status')->trim() ?: null,
            $request->string('status')->trim() ?: null
        );

        return ApiResponse::success($result, 'OK', 200);
    }

    public function orders(Request $request): JsonResponse
    {
        $this->authorize('viewReports');
        $result = $this->reportService->ordersReport(
            $request->user(),
            $request->string('status')->trim() ?: null,
            $request->string('payment_status')->trim() ?: null,
            $request->string('fulfillment_status')->trim() ?: null,
            $request->integer('branch_id') ?: null,
            $request->integer('customer_id') ?: null,
            $request->string('from_date')->trim() ?: null,
            $request->string('to_date')->trim() ?: null
        );

        return ApiResponse::success($result, 'OK', 200);
    }

    public function stockLow(Request $request): JsonResponse
    {
        $this->authorize('viewReports');
        $items = $this->reportService->stockLow($request->user(), $request->integer('branch_id') ?: null);

        return ApiResponse::success($items, 'OK', 200);
    }

    public function topProducts(Request $request): JsonResponse
    {
        $this->authorize('viewReports');
        $result = $this->reportService->topProducts(
            $request->user(),
            $request->string('from_date')->trim() ?: null,
            $request->string('to_date')->trim() ?: null,
            $request->integer('branch_id') ?: null,
            $request->integer('limit', 10)
        );

        return ApiResponse::success($result, 'OK', 200);
    }

    public function topCustomers(Request $request): JsonResponse
    {
        $this->authorize('viewReports');
        $result = $this->reportService->topCustomers(
            $request->user(),
            $request->string('from_date')->trim() ?: null,
            $request->string('to_date')->trim() ?: null,
            $request->integer('limit', 10)
        );

        return ApiResponse::success($result, 'OK', 200);
    }

    public function salesByBranch(Request $request): JsonResponse
    {
        $this->authorize('viewReports');
        $result = $this->reportService->salesByBranch(
            $request->user(),
            $request->string('from_date')->trim() ?: null,
            $request->string('to_date')->trim() ?: null
        );

        return ApiResponse::success($result, 'OK', 200);
    }
}
