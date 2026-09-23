<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StorefrontSettingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'template_key' => $this->template_key ?: 'megastore',
            'accent_color' => $this->accent_color,
            'accent_color_soft' => $this->accent_color_soft,
            'store_name' => $this->store_name,
            'store_tagline' => $this->store_tagline,
            'store_description' => $this->store_description,
            'topbar_message' => $this->topbar_message,
            'hero_search_placeholder' => $this->hero_search_placeholder,
            'home_categories_title' => $this->home_categories_title,
            'home_categories_subtitle' => $this->home_categories_subtitle,
            'home_brands_title' => $this->home_brands_title,
            'home_brands_subtitle' => $this->home_brands_subtitle,
            'home_featured_title' => $this->home_featured_title,
            'home_featured_subtitle' => $this->home_featured_subtitle,
            'topbar_links' => $this->topbar_links ?? [],
            'store_policies' => $this->store_policies ?? [],
            'social_links' => $this->social_links ?? [],
            'payment_badges' => $this->payment_badges ?? [],
            'home_featured_cards' => $this->home_featured_cards ?? [],
            'newsletter_title' => $this->newsletter_title,
            'newsletter_description' => $this->newsletter_description,
            'footer_legal' => $this->footer_legal,
        ];
    }
}
