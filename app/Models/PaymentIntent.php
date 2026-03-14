<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PaymentIntent extends Model
{
    use BelongsToCompany;

    protected $fillable = [
        'company_id',
        'branch_id',
        'order_id',
        'payment_gateway_id',
        'company_payment_gateway_id',
        'branch_payment_gateway_id',
        'provider_reference',
        'provider_payment_id',
        'provider_checkout_id',
        'payment_method',
        'currency',
        'amount',
        'status',
        'provider_event',
        'provider_status',
        'decline_code',
        'merchant_message',
        'user_message',
        'request_payload',
        'response_payload',
        'idempotency_key',
        'expires_at',
        'paid_at',
        'failed_at',
        'cancelled_at',
        'last_webhook_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'request_payload' => 'array',
            'response_payload' => 'array',
            'expires_at' => 'datetime',
            'paid_at' => 'datetime',
            'failed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'last_webhook_at' => 'datetime',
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

    public function paymentGateway(): BelongsTo
    {
        return $this->belongsTo(PaymentGateway::class);
    }

    public function companyPaymentGateway(): BelongsTo
    {
        return $this->belongsTo(CompanyPaymentGateway::class, 'company_payment_gateway_id');
    }

    public function branchPaymentGateway(): BelongsTo
    {
        return $this->belongsTo(BranchPaymentGateway::class, 'branch_payment_gateway_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'payment_intent_id');
    }

    public function scopeForCompany(Builder $query, ?int $companyId): Builder
    {
        if ($companyId === null) {
            return $query;
        }
        return $query->where('company_id', $companyId);
    }

    public function scopeByStatus(Builder $query, string $status): Builder
    {
        return $query->where('status', $status);
    }

    public function scopeForOrder(Builder $query, int $orderId): Builder
    {
        return $query->where('order_id', $orderId);
    }
}
