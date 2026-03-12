<?php

namespace App\Http\Requests\ProductStock;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductStockRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', \App\Models\ProductStock::class) ?? false;
    }

    public function rules(): array
    {
        $user = $this->user();
        $companyId = $user?->isSuperAdmin() ? $this->input('company_id') : $user?->company_id;

        $rules = [
            'branch_id' => [
                'required',
                Rule::exists('branches', 'id')->where('company_id', $companyId),
                Rule::unique('product_stocks')->where('product_id', $this->input('product_id')),
            ],
            'product_id' => ['required', Rule::exists('products', 'id')->where('company_id', $companyId)],
            'stock' => ['required', 'integer', 'min:0'],
            'reserved_stock' => ['nullable', 'integer', 'min:0'],
            'min_stock' => ['nullable', 'integer', 'min:0'],
            'max_stock' => ['nullable', 'integer', 'min:0', 'gte:min_stock'],
            'location' => ['nullable', 'string', 'max:100'],
            'is_available' => ['nullable', 'boolean'],
        ];
        if ($user?->isSuperAdmin()) {
            $rules['company_id'] = ['required', 'exists:companies,id'];
        }

        return $rules;
    }
}
