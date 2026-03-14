<?php

namespace App\Http\Requests\StorefrontCategoryFloor;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStorefrontCategoryFloorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $floor = $this->route('storefront_category_floor');

        return [
            'category_id' => ['sometimes', 'required', Rule::exists('categories', 'id')->where('company_id', $floor->company_id)],
            'banner_id' => ['nullable', Rule::exists('storefront_banners', 'id')->where('company_id', $floor->company_id)],
            'title_override' => ['nullable', 'string', 'max:255'],
            'product_source' => ['nullable', Rule::in(['featured', 'latest', 'sale'])],
            'product_limit' => ['nullable', 'integer', 'min:4', 'max:8'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
