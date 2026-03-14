<?php

namespace App\Jobs;

use App\Models\ElectronicDocument;
use App\Services\Payments\ElectronicDocumentService;
use App\Services\Payments\SunatSubmissionService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class IssueElectronicDocumentJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $electronicDocumentId
    ) {}

    public function handle(
        SunatSubmissionService $submissionService,
        ElectronicDocumentService $documentService
    ): void {
        $document = ElectronicDocument::with(['company.einvoiceConfig', 'branch', 'customer', 'items', 'relatedDocument'])
            ->find($this->electronicDocumentId);

        if (! $document) {
            return;
        }

        $result = $submissionService->submit($document);
        $documentService->issue($document, $result);
    }
}
