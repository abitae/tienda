<?php

namespace App\Jobs;

use App\Models\ShipmentGuide;
use App\Services\ShipmentGuideService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class IssueShipmentGuideJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $shipmentGuideId
    ) {}

    public function handle(ShipmentGuideService $shipmentGuideService): void
    {
        $guide = ShipmentGuide::with(['company.einvoiceConfig', 'branch', 'customer', 'order', 'items'])
            ->find($this->shipmentGuideId);

        if (! $guide) {
            return;
        }

        $shipmentGuideService->submit($guide);
    }
}
