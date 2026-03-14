<?php

namespace App\Http\Requests\StorefrontCategoryFloor;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStorefrontCategoryFloorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $companyId = $this->user()?->isSuperAdmin() ? $this->input('company_id') : $this->user()?->company_id;

        $rules = [
            'category_id' => ['required', Rule::exists('categories', 'id')->where('company_id', $companyId)],
            'banner_id' => ['nullable', Rule::exists('storefront_banners', 'id')->where('company_id', $companyId)],
            'title_override' => ['nullable', 'string', 'max:255'],
            'product_source' => ['nullable', Rule::in(['featured', 'latest', 'sale'])],
            'product_limit' => ['nullable', 'integer', 'min:4', 'max:8'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];

        if ($this->user()?->isSuperAdmin()) {
            $rules['company_id'] = ['required', Rule::exists('companies', 'id')];
        }

        return $rules;
    }
}
