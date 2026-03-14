<?php

namespace App\Jobs;

use App\Models\ElectronicDocument;
use App\Services\Payments\ElectronicDocumentPdfService;
use App\Services\Payments\ElectronicDocumentStorageService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class GenerateElectronicDocumentPdfJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $electronicDocumentId
    ) {}

    public function handle(
        ElectronicDocumentPdfService $pdfService,
        ElectronicDocumentStorageService $storageService
    ): void {
        $document = ElectronicDocument::with(['company', 'branch', 'customer', 'items', 'relatedDocument'])
            ->find($this->electronicDocumentId);

        if (! $document) {
            return;
        }

        $pdf = $pdfService->render($document);
        $document->update([
            'pdf_path' => $storageService->put($document, 'pdf', 'pdf', $pdf),
        ]);
    }
}
