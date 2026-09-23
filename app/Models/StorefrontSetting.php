<?php

namespace App\Models;

use App\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StorefrontSetting extends Model
{
    use BelongsToCompany;

    protected $fillable = [
        'company_id',
        'template_key',
        'accent_color',
        'accent_color_soft',
        'store_name',
        'store_tagline',
        'store_description',
        'topbar_message',
        'hero_search_placeholder',
        'home_categories_title',
        'home_categories_subtitle',
        'home_brands_title',
        'home_brands_subtitle',
        'home_featured_title',
        'home_featured_subtitle',
        'topbar_links',
        'store_policies',
        'social_links',
        'payment_badges',
        'home_featured_cards',
        'newsletter_title',
        'newsletter_description',
        'footer_legal',
    ];

    protected function casts(): array
    {
        return [
            'topbar_links' => 'array',
            'store_policies' => 'array',
            'social_links' => 'array',
            'payment_badges' => 'array',
            'home_featured_cards' => 'array',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function scopeForCompany(Builder $query, ?int $companyId): Builder
    {
        if ($companyId === null) {
            return $query;
        }

        return $query->where('company_id', $companyId);
    }
}
