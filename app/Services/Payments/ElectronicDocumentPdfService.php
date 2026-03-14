<?php

namespace App\Services\Payments;

use App\Models\ElectronicDocument;
use Barryvdh\DomPDF\Facade\Pdf;

class ElectronicDocumentPdfService
{
    public function render(ElectronicDocument $document): string
    {
        return Pdf::loadView('pdf.electronic-document', [
            'document' => $document->loadMissing(['company', 'branch', 'customer', 'items', 'relatedDocument']),
        ])->output();
    }
}
