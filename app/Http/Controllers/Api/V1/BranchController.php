<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Branch\StoreBranchRequest;
use App\Http\Requests\Branch\UpdateBranchRequest;
use App\Http\Resources\BranchResource;
use App\Models\Branch;
use App\Services\BranchService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class BranchController extends Controller
{
    public function __construct(
        private BranchService $branchService
    ) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Branch::class);
        $result = $this->branchService->list(request()->user());

        return ApiResponse::success(BranchResource::collection($result), 'OK', 200);
    }

    public function store(StoreBranchRequest $request): JsonResponse
    {
        $branch = $this->branchService->store($request->validated(), $request->user());

        return ApiResponse::success(new BranchResource($branch), 'Branch created', 201);
    }

    public function show(Branch $branch): JsonResponse
    {
        $this->authorize('view', $branch);

        return ApiResponse::success(new BranchResource($branch), 'OK', 200);
    }

    public function update(UpdateBranchRequest $request, Branch $branch): JsonResponse
    {
        $branch = $this->branchService->update($branch, $request->validated());

        return ApiResponse::success(new BranchResource($branch), 'Branch updated', 200);
    }

    public function destroy(Branch $branch): JsonResponse
    {
        $this->authorize('delete', $branch);
        $this->branchService->destroy($branch);

        return ApiResponse::success(null, 'Branch deleted', 200);
    }
}
