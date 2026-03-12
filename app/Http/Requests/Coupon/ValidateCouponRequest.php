<?php

namespace App\Http\Requests\Coupon;

use Illuminate\Foundation\Http\FormRequest;

class ValidateCouponRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        return [
            'code' => ['required', 'string', 'max:50'],
            'order_total' => ['nullable', 'numeric', 'min:0'],
            'cart_total' => ['nullable', 'numeric', 'min:0'],
        ];
    }
}
