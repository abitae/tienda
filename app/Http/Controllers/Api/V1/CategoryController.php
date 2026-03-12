<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Services\CategoryService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    public function __construct(
        private CategoryService $categoryService
    ) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Category::class);
        $tree = request()->boolean('tree');
        $result = $this->categoryService->list(request()->user(), $tree);

        return ApiResponse::success(CategoryResource::collection($result), 'OK', 200);
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = $this->categoryService->store($request->validated(), $request->user());

        return ApiResponse::success(new CategoryResource($category), 'Category created', 201);
    }

    public function show(Category $category): JsonResponse
    {
        $this->authorize('view', $category);
        $category->load(['parent', 'children']);

        return ApiResponse::success(new CategoryResource($category), 'OK', 200);
    }

    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $category = $this->categoryService->update($category, $request->validated());

        return ApiResponse::success(new CategoryResource($category), 'Category updated', 200);
    }

    public function destroy(Category $category): JsonResponse
    {
        $this->authorize('delete', $category);
        $this->categoryService->destroy($category);

        return ApiResponse::success(null, 'Category deleted', 200);
    }
}
