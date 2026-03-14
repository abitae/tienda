<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Report\OrdersReportRequest;
use App\Http\Requests\Report\ReportExportRequest;
use App\Http\Requests\Report\SalesByBranchReportRequest;
use App\Http\Requests\Report\SalesReportRequest;
use App\Http\Requests\Report\StockLowReportRequest;
use App\Http\Requests\Report\TopCustomersReportRequest;
use App\Http\Requests\Report\TopProductsReportRequest;
use App\Services\ReportService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function __construct(
        private ReportService $reportService
    ) {}

    public function sales(SalesReportRequest $request): JsonResponse
    {
        return ApiResponse::success(
            $this->reportService->sales($request->user(), $request->validated()),
            'OK',
            200
        );
    }

    public function orders(OrdersReportRequest $request): JsonResponse
    {
        return ApiResponse::success(
            $this->reportService->ordersReport($request->user(), $request->validated()),
            'OK',
            200
        );
    }

    public function stockLow(StockLowReportRequest $request): JsonResponse
    {
        return ApiResponse::success(
            $this->reportService->stockLow($request->user(), $request->validated()),
            'OK',
            200
        );
    }

    public function topProducts(TopProductsReportRequest $request): JsonResponse
    {
        return ApiResponse::success(
            $this->reportService->topProducts($request->user(), $request->validated()),
            'OK',
            200
        );
    }

    public function topCustomers(TopCustomersReportRequest $request): JsonResponse
    {
        return ApiResponse::success(
            $this->reportService->topCustomers($request->user(), $request->validated()),
            'OK',
            200
        );
    }

    public function salesByBranch(SalesByBranchReportRequest $request): JsonResponse
    {
        return ApiResponse::success(
            $this->reportService->salesByBranch($request->user(), $request->validated()),
            'OK',
            200
        );
    }

    public function export(ReportExportRequest $request, string $report, string $format): StreamedResponse|Response
    {
        return $this->reportService->export($request->user(), $report, $request->validated(), $format);
    }
}
