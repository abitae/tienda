<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class StorefrontSection extends Model
{
    protected $fillable = [
        'company_id',
        'key',
        'name',
        'type',
        'description',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function scopeForCompany(Builder $query, ?int $companyId): Builder
    {
        return $query->where(function (Builder $inner) use ($companyId) {
            $inner->whereNull('company_id');

            if ($companyId !== null) {
                $inner->orWhere('company_id', $companyId);
            }
        });
    }
}
