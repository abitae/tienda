<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductImage\StoreProductImageRequest;
use App\Http\Requests\ProductImage\UpdateProductImageRequest;
use App\Http\Resources\ProductImageResource;
use App\Models\Product;
use App\Models\ProductImage;
use App\Services\ProductImageService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class ProductImageController extends Controller
{
    public function __construct(
        private ProductImageService $productImageService
    ) {}

    public function store(StoreProductImageRequest $request, Product $product): JsonResponse
    {
        $image = $this->productImageService->store($product, $request->validated());

        return ApiResponse::success(new ProductImageResource($image), 'Image added', 201);
    }

    public function update(UpdateProductImageRequest $request, Product $product, ProductImage $image): JsonResponse
    {
        if ($image->product_id !== $product->id) {
            abort(404);
        }
        $image = $this->productImageService->update($image, $request->validated());

        return ApiResponse::success(new ProductImageResource($image), 'Image updated', 200);
    }

    public function destroy(Product $product, ProductImage $image): JsonResponse
    {
        $this->authorize('update', $product);
        if ($image->product_id !== $product->id) {
            abort(404);
        }
        $this->productImageService->destroy($image);

        return ApiResponse::success(null, 'Image deleted', 200);
    }
}
