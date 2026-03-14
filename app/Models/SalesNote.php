<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SalesNote extends Model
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
        'issue_date',
        'currency',
        'customer_name',
        'customer_document_type',
        'customer_document_number',
        'shipping_address_text',
        'billing_address_text',
        'subtotal',
        'tax_total',
        'discount_total',
        'total',
        'notes',
        'pdf_path',
        'printed_at',
        'cancelled_at',
    ];

    protected function casts(): array
    {
        return [
            'issue_date' => 'datetime',
            'subtotal' => 'decimal:2',
            'tax_total' => 'decimal:2',
            'discount_total' => 'decimal:2',
            'total' => 'decimal:2',
            'printed_at' => 'datetime',
            'cancelled_at' => 'datetime',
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
        return $this->hasMany(SalesNoteItem::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(SalesNoteEvent::class);
    }

    public function electronicDocuments(): HasMany
    {
        return $this->hasMany(ElectronicDocument::class);
    }

    public function scopeForCompany(Builder $query, ?int $companyId): Builder
    {
        if ($companyId === null) {
            return $query;
        }

        return $query->where('company_id', $companyId);
    }
}
