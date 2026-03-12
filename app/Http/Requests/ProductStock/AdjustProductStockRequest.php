<?php

namespace App\Http\Requests\ProductStock;

use Illuminate\Foundation\Http\FormRequest;

class AdjustProductStockRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('product_stock')) ?? false;
    }

    public function rules(): array
    {
        return [
            'type' => ['required', 'string', 'in:in,out,adjustment'],
            'quantity' => ['required', 'integer'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
