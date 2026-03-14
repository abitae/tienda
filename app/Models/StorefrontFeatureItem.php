<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StorefrontFeatureItem extends Model
{
    protected $fillable = [
        'storefront_feature_group_id',
        'title',
        'subtitle',
        'description',
        'icon',
        'url',
        'badge',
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

    public function group(): BelongsTo
    {
        return $this->belongsTo(StorefrontFeatureGroup::class, 'storefront_feature_group_id');
    }
}
