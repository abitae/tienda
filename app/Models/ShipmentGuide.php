<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ShipmentGuide extends Model
{
    use BelongsToCompany;

    protected $fillable = [
        'company_id',
        'branch_id',
        'order_id',
        'customer_id',
        'series',
        'correlative',
        'full_number',
        'status',
        'sunat_status',
        'sunat_ticket',
        'sunat_code',
        'sunat_description',
        'issue_date',
        'transfer_date',
        'transfer_reason_code',
        'transfer_reason_description',
        'transport_mode',
        'gross_weight',
        'weight_unit',
        'package_count',
        'recipient_name',
        'recipient_document_type',
        'recipient_document_number',
        'departure_ubigeo',
        'departure_address',
        'arrival_ubigeo',
        'arrival_address',
        'transportist_document_type',
        'transportist_document_number',
        'transportist_name',
        'transportist_mtc',
        'vehicle_plate',
        'driver_document_type',
        'driver_document_number',
        'xml_signed_path',
        'cdr_zip_path',
        'pdf_path',
        'xml_signed_content',
        'sunat_response_payload',
        'error_message',
        'accepted_at',
    ];

    protected function casts(): array
    {
        return [
            'issue_date' => 'datetime',
            'transfer_date' => 'datetime',
            'gross_weight' => 'decimal:2',
            'sunat_response_payload' => 'array',
            'accepted_at' => 'datetime',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(ShipmentGuideItem::class);
    }

    public function scopeForCompany(Builder $query, ?int $companyId): Builder
    {
        if ($companyId === null) {
            return $query;
        }

        return $query->where('company_id', $companyId);
    }
}
