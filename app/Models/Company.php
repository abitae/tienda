<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Company extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'legal_name',
        'tax_id',
        'email',
        'phone',
        'logo',
        'website',
        'currency',
        'timezone',
        'country',
        'city',
        'address',
        'settings',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'settings' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function branches(): HasMany
    {
        return $this->hasMany(Branch::class);
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'company_id');
    }

    public function categories(): HasMany
    {
        return $this->hasMany(Category::class, 'company_id');
    }

    public function tags(): HasMany
    {
        return $this->hasMany(Tag::class, 'company_id');
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'company_id');
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class, 'company_id');
    }

    public function customerAccounts(): HasMany
    {
        return $this->hasMany(CustomerAccount::class, 'company_id');
    }

    public function addresses(): HasMany
    {
        return $this->hasMany(Address::class, 'company_id');
    }

    public function coupons(): HasMany
    {
        return $this->hasMany(Coupon::class, 'company_id');
    }

    public function carts(): HasMany
    {
        return $this->hasMany(Cart::class, 'company_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'company_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'company_id');
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class, 'company_id');
    }

    public function einvoiceConfig(): HasOne
    {
        return $this->hasOne(CompanyEinvoiceConfig::class);
    }

    public function salesNotes(): HasMany
    {
        return $this->hasMany(SalesNote::class);
    }

    public function salesNoteSeries(): HasMany
    {
        return $this->hasMany(SalesNoteSeries::class);
    }

    public function sunatSeries(): HasMany
    {
        return $this->hasMany(SunatSeries::class);
    }

    public function electronicDocuments(): HasMany
    {
        return $this->hasMany(ElectronicDocument::class);
    }

    public function shipmentGuides(): HasMany
    {
        return $this->hasMany(ShipmentGuide::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }
}
