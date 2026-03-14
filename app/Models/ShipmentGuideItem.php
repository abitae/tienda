<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ShipmentGuideItem extends Model
{
    protected $fillable = [
        'shipment_guide_id',
        'order_item_id',
        'product_id',
        'sku',
        'description',
        'sunat_product_code',
        'unit_code',
        'quantity',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
        ];
    }

    public function shipmentGuide(): BelongsTo
    {
        return $this->belongsTo(ShipmentGuide::class);
    }
}
