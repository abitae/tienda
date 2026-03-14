<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ElectronicDocument extends Model
{
    use BelongsToCompany;

    protected $fillable = [
        'company_id',
        'branch_id',
        'order_id',
        'sales_note_id',
        'customer_id',
        'related_document_id',
        'document_type',
        'series',
        'correlative',
        'full_number',
        'currency',
        'issue_date',
        'operation_type',
        'status',
        'sunat_status',
        'sunat_ticket',
        'sunat_code',
        'sunat_description',
        'hash',
        'qr_payload',
        'customer_name',
        'customer_document_type',
        'customer_document_number',
        'xml_signed_path',
        'cdr_zip_path',
        'pdf_path',
        'xml_signed_content',
        'request_payload',
        'sunat_response_payload',
        'total_taxed',
        'total_exonerated',
        'total_unaffected',
        'total_igv',
        'total_discount',
        'subtotal',
        'total',
        'error_message',
        'sent_at',
        'accepted_at',
        'rejected_at',
        'voided_at',
    ];

    protected function casts(): array
    {
        return [
            'issue_date' => 'datetime',
            'request_payload' => 'array',
            'sunat_response_payload' => 'array',
            'total_taxed' => 'decimal:2',
            'total_exonerated' => 'decimal:2',
            'total_unaffected' => 'decimal:2',
            'total_igv' => 'decimal:2',
            'total_discount' => 'decimal:2',
            'subtotal' => 'decimal:2',
            'total' => 'decimal:2',
            'sent_at' => 'datetime',
            'accepted_at' => 'datetime',
            'rejected_at' => 'datetime',
            'voided_at' => 'datetime',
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

    public function salesNote(): BelongsTo
    {
        return $this->belongsTo(SalesNote::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function relatedDocument(): BelongsTo
    {
        return $this->belongsTo(self::class, 'related_document_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(ElectronicDocumentItem::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(ElectronicDocumentEvent::class);
    }

    public function scopeForCompany(Builder $query, ?int $companyId): Builder
    {
        if ($companyId === null) {
            return $query;
        }

        return $query->where('company_id', $companyId);
    }
}
