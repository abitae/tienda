<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class CompanyPaymentGateway extends Model
{
    use BelongsToCompany, SoftDeletes;

    protected $fillable = [
        'company_id',
        'payment_gateway_id',
        'environment',
        'public_key',
        'secret_key',
        'access_token',
        'api_key',
        'merchant_code',
        'hash_key',
        'webhook_secret',
        'webhook_url',
        'extra_config',
        'is_enabled',
        'is_default',
    ];

    protected function casts(): array
    {
        return [
            'extra_config' => 'array',
            'secret_key' => 'encrypted',
            'access_token' => 'encrypted',
            'api_key' => 'encrypted',
            'hash_key' => 'encrypted',
            'webhook_secret' => 'encrypted',
            'is_enabled' => 'boolean',
            'is_default' => 'boolean',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function paymentGateway(): BelongsTo
    {
        return $this->belongsTo(PaymentGateway::class);
    }

    public function branchPaymentGateways(): HasMany
    {
        return $this->hasMany(BranchPaymentGateway::class);
    }

    public function paymentIntents(): HasMany
    {
        return $this->hasMany(PaymentIntent::class);
    }

    public function scopeForCompany(Builder $query, ?int $companyId): Builder
    {
        if ($companyId === null) {
            return $query;
        }
        return $query->where('company_id', $companyId);
    }

    public function scopeEnabled(Builder $query): Builder
    {
        return $query->where('is_enabled', true);
    }

    public function scopeDefault(Builder $query): Builder
    {
        return $query->where('is_default', true);
    }
}
