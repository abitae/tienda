<?php

namespace App\Http\Requests\ProductStock;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductStockRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('product_stock')) ?? false;
    }

    public function rules(): array
    {
        return [
            'stock' => ['sometimes', 'integer', 'min:0'],
            'reserved_stock' => ['nullable', 'integer', 'min:0'],
            'min_stock' => ['nullable', 'integer', 'min:0'],
            'max_stock' => ['nullable', 'integer', 'min:0'],
            'location' => ['nullable', 'string', 'max:100'],
            'is_available' => ['nullable', 'boolean'],
        ];
    }
}
