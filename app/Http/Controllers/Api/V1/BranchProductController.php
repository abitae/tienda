<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Branch;
use App\Services\InventoryService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class BranchProductController extends Controller
{
    public function __construct(
        private InventoryService $inventoryService
    ) {}

    /**
     * Products that have stock in the given branch.
     */
    public function index(Branch $branch): JsonResponse
    {
        $this->authorize('view', $branch);
        $result = $this->inventoryService->productsForBranch($branch->id, request()->user());

        return ApiResponse::success(ProductResource::collection($result), 'OK', 200);
    }
}
