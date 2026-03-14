<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\ProductService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    public function __construct(
        private ProductService $productService
    ) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Product::class);
        $result = $this->productService->list(request()->user());

        return ApiResponse::success(ProductResource::collection($result), 'OK', 200);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = $this->productService->store($request->validated(), $request->user());

        return ApiResponse::success(new ProductDetailResource($product), 'Product created', 201);
    }

    public function show(Product $product): JsonResponse
    {
        $this->authorize('view', $product);
        $product->load(['category', 'brandEntity', 'tags', 'images']);

        return ApiResponse::success(new ProductDetailResource($product), 'OK', 200);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $product = $this->productService->update($product, $request->validated());

        return ApiResponse::success(new ProductDetailResource($product), 'Product updated', 200);
    }

    public function destroy(Product $product): JsonResponse
    {
        $this->authorize('delete', $product);
        $this->productService->destroy($product);

        return ApiResponse::success(null, 'Product deleted', 200);
    }
}
