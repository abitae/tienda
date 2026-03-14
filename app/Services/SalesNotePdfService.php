<?php

namespace App\Services;

use App\Models\SalesNote;
use Barryvdh\DomPDF\Facade\Pdf;

class SalesNotePdfService
{
    public function render(SalesNote $salesNote): string
    {
        return Pdf::loadView('pdf.sales-note', [
            'salesNote' => $salesNote->loadMissing(['company', 'branch', 'customer', 'items']),
        ])->output();
    }
}
