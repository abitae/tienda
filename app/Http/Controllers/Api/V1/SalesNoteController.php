<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\SalesNoteResource;
use App\Models\SalesNote;
use App\Services\SalesNoteService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SalesNoteController extends Controller
{
    public function __construct(
        private SalesNoteService $salesNoteService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', SalesNote::class);

        $query = SalesNote::query()
            ->forUser($request->user())
            ->with(['branch', 'customer', 'order']);

        if ($request->filled('order_id')) {
            $query->where('order_id', $request->integer('order_id'));
        }
        if ($request->filled('branch_id')) {
            $query->where('branch_id', $request->integer('branch_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }
        if ($request->filled('full_number')) {
            $query->where('full_number', 'like', '%'.$request->string('full_number')->toString().'%');
        }

        $result = $query->orderByDesc('issue_date')->paginate($request->integer('per_page', 15));

        return ApiResponse::success(SalesNoteResource::collection($result), 'OK', 200);
    }

    public function show(SalesNote $sales_note): JsonResponse
    {
        $this->authorize('view', $sales_note);

        return ApiResponse::success(new SalesNoteResource($sales_note->load(['items', 'order', 'customer', 'branch'])), 'OK', 200);
    }

    public function pdf(SalesNote $sales_note): BinaryFileResponse
    {
        $this->authorize('view', $sales_note);

        if (! $sales_note->pdf_path) {
            $this->salesNoteService->storePdf($sales_note);
            $sales_note->refresh();
        }

        return response()->download(Storage::disk(config('einvoice.storage_disk'))->path($sales_note->pdf_path), $sales_note->full_number.'.pdf');
    }

    public function cancel(Request $request, SalesNote $sales_note): JsonResponse
    {
        $this->authorize('update', $sales_note);
        $salesNote = $this->salesNoteService->cancel($sales_note, $request->user()?->id);

        return ApiResponse::success(new SalesNoteResource($salesNote), 'Sales note cancelled', 200);
    }
}
