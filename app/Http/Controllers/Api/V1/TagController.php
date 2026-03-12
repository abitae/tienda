<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tag\StoreTagRequest;
use App\Http\Requests\Tag\UpdateTagRequest;
use App\Http\Resources\TagResource;
use App\Models\Tag;
use App\Services\TagService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class TagController extends Controller
{
    public function __construct(
        private TagService $tagService
    ) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Tag::class);
        $result = $this->tagService->list(request()->user());

        return ApiResponse::success(TagResource::collection($result), 'OK', 200);
    }

    public function store(StoreTagRequest $request): JsonResponse
    {
        $tag = $this->tagService->store($request->validated(), $request->user());

        return ApiResponse::success(new TagResource($tag), 'Tag created', 201);
    }

    public function show(Tag $tag): JsonResponse
    {
        $this->authorize('view', $tag);

        return ApiResponse::success(new TagResource($tag), 'OK', 200);
    }

    public function update(UpdateTagRequest $request, Tag $tag): JsonResponse
    {
        $tag = $this->tagService->update($tag, $request->validated());

        return ApiResponse::success(new TagResource($tag), 'Tag updated', 200);
    }

    public function destroy(Tag $tag): JsonResponse
    {
        $this->authorize('delete', $tag);
        $this->tagService->destroy($tag);

        return ApiResponse::success(null, 'Tag deleted', 200);
    }
}
