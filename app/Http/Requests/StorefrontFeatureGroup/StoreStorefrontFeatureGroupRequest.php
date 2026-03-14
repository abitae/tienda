<?php

namespace App\Http\Requests\StorefrontFeatureGroup;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStorefrontFeatureGroupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $companyId = $this->user()?->isSuperAdmin() ? $this->input('company_id') : $this->user()?->company_id;

        $rules = [
            'section_key' => ['required', 'string', 'max:100'],
            'group_type' => ['required', Rule::in(['benefits', 'footer_column'])],
            'title' => ['nullable', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'icon' => ['nullable', 'string', 'max:255'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'items' => ['nullable', 'array'],
            'items.*.title' => ['required', 'string', 'max:255'],
            'items.*.subtitle' => ['nullable', 'string', 'max:255'],
            'items.*.description' => ['nullable', 'string', 'max:255'],
            'items.*.icon' => ['nullable', 'string', 'max:255'],
            'items.*.url' => ['nullable', 'string', 'max:500'],
            'items.*.badge' => ['nullable', 'string', 'max:255'],
            'items.*.is_active' => ['nullable', 'boolean'],
            'items.*.sort_order' => ['nullable', 'integer', 'min:0'],
        ];

        if ($this->user()?->isSuperAdmin()) {
            $rules['company_id'] = ['required', Rule::exists('companies', 'id')];
        }

        return $rules;
    }
}
