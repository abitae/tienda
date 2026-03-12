<?php

namespace App\Http\Requests\ProductImage;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        $productImage = $this->route('image');

        return $this->user()?->can('update', $productImage->product) ?? false;
    }

    public function rules(): array
    {
        return [
            'image_path' => ['sometimes', 'required', 'string', 'max:500'],
            'alt_text' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_main' => ['nullable', 'boolean'],
        ];
    }
}
