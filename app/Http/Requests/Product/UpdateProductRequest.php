<?php

namespace App\Http\Requests\Product;

use App\Enums\ProductStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('product')) ?? false;
    }

    public function rules(): array
    {
        $product = $this->route('product');

        return [
            'category_id' => ['nullable', Rule::exists('categories', 'id')->where('company_id', $product->company_id)],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('products', 'slug')->where('company_id', $product->company_id)->ignore($product->id)],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'sku' => ['sometimes', 'required', 'string', 'max:100', Rule::unique('products', 'sku')->where('company_id', $product->company_id)->ignore($product->id)],
            'barcode' => ['nullable', 'string', 'max:100'],
            'brand_id' => ['nullable', Rule::exists('brands', 'id')->where('company_id', $product->company_id)],
            'brand' => ['nullable', 'string', 'max:255'],
            'sunat_unit_code' => ['nullable', 'string', 'max:10'],
            'sunat_product_code' => ['nullable', 'string', 'max:50'],
            'price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'sale_price' => ['nullable', 'numeric', 'min:0', 'lte:price'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'tax_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'affectation_igv_code' => ['nullable', 'string', 'max:4'],
            'weight' => ['nullable', 'numeric', 'min:0'],
            'length' => ['nullable', 'numeric', 'min:0'],
            'width' => ['nullable', 'numeric', 'min:0'],
            'height' => ['nullable', 'numeric', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
            'featured' => ['nullable', 'boolean'],
            'track_stock' => ['nullable', 'boolean'],
            'allow_backorders' => ['nullable', 'boolean'],
            'requires_shipping' => ['nullable', 'boolean'],
            'status' => ['nullable', 'string', Rule::in(ProductStatus::values())],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string'],
            'tag_ids' => ['nullable', 'array'],
            'tag_ids.*' => ['integer', Rule::exists('tags', 'id')->where('company_id', $product->company_id)],
            'images' => ['nullable', 'array', 'min:1'],
            'images.*.image_path' => ['required_with:images', 'string', 'max:500'],
            'images.*.alt_text' => ['nullable', 'string', 'max:255'],
            'images.*.sort_order' => ['nullable', 'integer', 'min:0'],
            'images.*.is_main' => ['nullable', 'boolean'],
        ];
    }
}
