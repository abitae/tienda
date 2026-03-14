<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ElectronicDocumentItem extends Model
{
    protected $fillable = [
        'electronic_document_id',
        'order_item_id',
        'product_id',
        'sku',
        'description',
        'sunat_product_code',
        'unit_code',
        'quantity',
        'unit_value',
        'unit_price',
        'discount',
        'tax_base',
        'igv_percent',
        'igv_amount',
        'affectation_igv_code',
        'line_subtotal',
        'line_total',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_value' => 'decimal:2',
            'unit_price' => 'decimal:2',
            'discount' => 'decimal:2',
            'tax_base' => 'decimal:2',
            'igv_percent' => 'decimal:2',
            'igv_amount' => 'decimal:2',
            'line_subtotal' => 'decimal:2',
            'line_total' => 'decimal:2',
        ];
    }

    public function electronicDocument(): BelongsTo
    {
        return $this->belongsTo(ElectronicDocument::class);
    }
}
