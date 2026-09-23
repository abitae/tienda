<?php

namespace App\Http\Requests\StorefrontSetting;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertStorefrontSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $rules = [
            'template_key' => ['nullable', 'string', 'max:50'],
            'accent_color' => ['nullable', 'string', 'max:20'],
            'accent_color_soft' => ['nullable', 'string', 'max:20'],
            'store_name' => ['nullable', 'string', 'max:255'],
            'store_tagline' => ['nullable', 'string', 'max:255'],
            'store_description' => ['nullable', 'string'],
            'topbar_message' => ['nullable', 'string', 'max:255'],
            'hero_search_placeholder' => ['nullable', 'string', 'max:255'],
            'home_categories_title' => ['nullable', 'string', 'max:255'],
            'home_categories_subtitle' => ['nullable', 'string', 'max:255'],
            'home_brands_title' => ['nullable', 'string', 'max:255'],
            'home_brands_subtitle' => ['nullable', 'string', 'max:255'],
            'home_featured_title' => ['nullable', 'string', 'max:255'],
            'home_featured_subtitle' => ['nullable', 'string', 'max:255'],
            'newsletter_title' => ['nullable', 'string', 'max:255'],
            'newsletter_description' => ['nullable', 'string', 'max:255'],
            'footer_legal' => ['nullable', 'string'],
            'topbar_links' => ['nullable', 'array'],
            'topbar_links.*.label' => ['required_with:topbar_links', 'string', 'max:255'],
            'topbar_links.*.url' => ['required_with:topbar_links', 'string', 'max:500'],
            'store_policies' => ['nullable', 'array'],
            'store_policies.*.label' => ['required_with:store_policies', 'string', 'max:255'],
            'store_policies.*.value' => ['required_with:store_policies', 'string', 'max:255'],
            'social_links' => ['nullable', 'array'],
            'social_links.*.label' => ['required_with:social_links', 'string', 'max:255'],
            'social_links.*.url' => ['required_with:social_links', 'string', 'max:500'],
            'payment_badges' => ['nullable', 'array'],
            'payment_badges.*.label' => ['required_with:payment_badges', 'string', 'max:255'],
            'home_featured_cards' => ['nullable', 'array'],
            'home_featured_cards.*.title' => ['required_with:home_featured_cards', 'string', 'max:255'],
            'home_featured_cards.*.eyebrow' => ['nullable', 'string', 'max:255'],
            'home_featured_cards.*.description' => ['nullable', 'string', 'max:255'],
            'home_featured_cards.*.cta_label' => ['nullable', 'string', 'max:255'],
            'home_featured_cards.*.cta_url' => ['nullable', 'string', 'max:500'],
            'home_featured_cards.*.product_source' => ['nullable', Rule::in(['featured', 'latest', 'sale'])],
        ];

        if ($this->user()?->isSuperAdmin()) {
            $rules['company_id'] = ['nullable', Rule::exists('companies', 'id')];
        }

        return $rules;
    }
}
