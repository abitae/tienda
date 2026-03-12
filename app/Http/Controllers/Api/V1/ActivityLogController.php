<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ActivityLogResource;
use App\Models\ActivityLog;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', ActivityLog::class);
        $query = ActivityLog::query()->forUser($request->user())->with(['user', 'company']);
        if ($request->filled('module')) {
            $query->where('module', $request->string('module'));
        }
        if ($request->filled('action')) {
            $query->where('action', $request->string('action'));
        }
        if ($request->filled('user_id')) {
            $query->where('user_id', $request->integer('user_id'));
        }
        if ($request->filled('company_id') && $request->user()?->isSuperAdmin()) {
            $query->where('company_id', $request->integer('company_id'));
        }
        if ($request->filled('date')) {
            $query->whereDate('created_at', $request->date('date'));
        }
        $result = $query->orderByDesc('created_at')->paginate($request->integer('per_page', 15));

        return ApiResponse::success(ActivityLogResource::collection($result), 'OK', 200);
    }
}
