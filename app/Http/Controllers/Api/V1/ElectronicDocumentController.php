<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ElectronicDocument\CreateCreditNoteRequest;
use App\Http\Resources\ElectronicDocumentResource;
use App\Jobs\IssueElectronicDocumentJob;
use App\Models\ElectronicDocument;
use App\Services\Payments\ElectronicDocumentService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ElectronicDocumentController extends Controller
{
    public function __construct(
        private ElectronicDocumentService $documentService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', ElectronicDocument::class);

        $query = ElectronicDocument::query()
            ->forUser($request->user())
            ->with(['salesNote', 'relatedDocument']);

        foreach (['order_id', 'document_type', 'status', 'sunat_status'] as $filter) {
            if ($request->filled($filter)) {
                $query->where($filter, $request->input($filter));
            }
        }

        $result = $query->orderByDesc('issue_date')->paginate($request->integer('per_page', 15));

        return ApiResponse::success(ElectronicDocumentResource::collection($result), 'OK', 200);
    }

    public function show(ElectronicDocument $electronic_document): JsonResponse
    {
        $this->authorize('view', $electronic_document);

        return ApiResponse::success(new ElectronicDocumentResource($electronic_document->load(['items', 'salesNote', 'relatedDocument'])), 'OK', 200);
    }

    public function retry(ElectronicDocument $electronic_document): JsonResponse
    {
        $this->authorize('update', $electronic_document);

        $document = $this->documentService->retry($electronic_document);
        IssueElectronicDocumentJob::dispatch($document->id);

        return ApiResponse::success(new ElectronicDocumentResource($document), 'Electronic document re-queued', 200);
    }

    public function xml(ElectronicDocument $electronic_document): BinaryFileResponse
    {
        $this->authorize('view', $electronic_document);

        return response()->download(Storage::disk(config('einvoice.storage_disk'))->path($electronic_document->xml_signed_path), $electronic_document->full_number.'.xml');
    }

    public function cdr(ElectronicDocument $electronic_document): BinaryFileResponse
    {
        $this->authorize('view', $electronic_document);

        return response()->download(Storage::disk(config('einvoice.storage_disk'))->path($electronic_document->cdr_zip_path), 'R-'.$electronic_document->full_number.'.zip');
    }

    public function pdf(ElectronicDocument $electronic_document): BinaryFileResponse
    {
        $this->authorize('view', $electronic_document);

        return response()->download(Storage::disk(config('einvoice.storage_disk'))->path($electronic_document->pdf_path), $electronic_document->full_number.'.pdf');
    }

    public function creditNote(CreateCreditNoteRequest $request, ElectronicDocument $electronic_document): JsonResponse
    {
        $this->authorize('update', $electronic_document);

        $creditNote = $this->documentService->createCreditNote($electronic_document, $request->user());
        IssueElectronicDocumentJob::dispatch($creditNote->id);

        return ApiResponse::success(new ElectronicDocumentResource($creditNote), 'Credit note queued', 201);
    }
}
