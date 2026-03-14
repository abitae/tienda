<?php

namespace App\Services;

use App\Models\ShipmentGuide;
use Barryvdh\DomPDF\Facade\Pdf;

class ShipmentGuidePdfService
{
    public function render(ShipmentGuide $guide): string
    {
        return Pdf::loadView('pdf.shipment-guide', [
            'guide' => $guide->loadMissing(['company', 'branch', 'order', 'items']),
        ])->output();
    }
}
