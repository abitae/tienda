<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cart extends Model
{
    use BelongsToCompany;

    public const STATUS_ACTIVE = 'active';
    public const STATUS_ABANDONED = 'abandoned';
    public const STATUS_CONVERTED = 'converted';
    public const STATUS_EXPIRED = 'expired';

    protected $fillable = [
        'company_id',
        'user_id',
        'customer_id',
        'branch_id',
        'session_id',
        'status',
        'subtotal',
        'tax_total',
        'discount_total',
        'total',
        'coupon_id',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'tax_total' => 'decimal:2',
            'discount_total' => 'decimal:2',
            'total' => 'decimal:2',
            'expires_at' => 'datetime',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function coupon(): BelongsTo
    {
        return $this->belongsTo(Coupon::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(CartItem::class, 'cart_id');
    }

    public function scopeForCompany(Builder $query, ?int $companyId): Builder
    {
        if ($companyId === null) {
            return $query;
        }

        return $query->where('company_id', $companyId);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeForUserOrSession(Builder $query, ?User $user, ?string $sessionId): Builder
    {
        $query->forCompany($user?->company_id);
        if ($user && $user->company_id) {
            $query->where(function (Builder $q) use ($user, $sessionId) {
                $q->where('user_id', $user->id);
                if ($sessionId !== null && $sessionId !== '') {
                    $q->orWhere('session_id', $sessionId);
                }
            });
        } elseif ($sessionId !== null && $sessionId !== '') {
            $query->where('session_id', $sessionId);
        } else {
            $query->whereRaw('1 = 0');
        }

        return $query;
    }
}
