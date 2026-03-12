<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductStock\AdjustProductStockRequest;
use App\Http\Requests\ProductStock\StoreProductStockRequest;
use App\Http\Requests\ProductStock\UpdateProductStockRequest;
use App\Http\Resources\ProductStockResource;
use App\Models\ProductStock;
use App\Services\InventoryService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductStockController extends Controller
{
    public function __construct(
        private InventoryService $inventoryService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', ProductStock::class);
        $branchId = $request->integer('branch_id') ?: null;
        $result = $this->inventoryService->listStocks($request->user(), $branchId);

        return ApiResponse::success(ProductStockResource::collection($result), 'OK', 200);
    }

    public function store(StoreProductStockRequest $request): JsonResponse
    {
        $productStock = $this->inventoryService->storeStock($request->validated(), $request->user());

        return ApiResponse::success(new ProductStockResource($productStock->load(['product', 'branch'])), 'Product stock created', 201);
    }

    public function show(ProductStock $product_stock): JsonResponse
    {
        $this->authorize('view', $product_stock);
        $product_stock->load(['product', 'branch']);

        return ApiResponse::success(new ProductStockResource($product_stock), 'OK', 200);
    }

    public function update(UpdateProductStockRequest $request, ProductStock $product_stock): JsonResponse
    {
        $product_stock = $this->inventoryService->updateStock($product_stock, $request->validated());

        return ApiResponse::success(new ProductStockResource($product_stock), 'Product stock updated', 200);
    }

    public function destroy(ProductStock $product_stock): JsonResponse
    {
        $this->authorize('delete', $product_stock);
        $product_stock->delete();

        return ApiResponse::success(null, 'Product stock deleted', 200);
    }

    /**
     * Adjust stock (in/out/adjustment) and record movement.
     */
    public function adjust(AdjustProductStockRequest $request, ProductStock $product_stock): JsonResponse
    {
        $product_stock = $this->inventoryService->adjustStock(
            $product_stock,
            $request->validated('type'),
            (int) $request->validated('quantity'),
            $request->validated('notes'),
            $request->user()
        );

        return ApiResponse::success(new ProductStockResource($product_stock), 'Stock adjusted', 200);
    }
}
