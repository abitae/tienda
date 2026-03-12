<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\StockMovementResource;
use App\Models\StockMovement;
use App\Services\InventoryService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StockMovementController extends Controller
{
    public function __construct(
        private InventoryService $inventoryService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', StockMovement::class);
        $branchId = $request->integer('branch_id') ?: null;
        $productId = $request->integer('product_id') ?: null;
        $result = $this->inventoryService->listMovements($request->user(), $branchId, $productId);

        return ApiResponse::success(StockMovementResource::collection($result), 'OK', 200);
    }
}
