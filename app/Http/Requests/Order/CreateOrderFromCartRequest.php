<?php

namespace App\Http\Requests\Order;

use App\Enums\ReceiptType;
use App\Models\Order;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateOrderFromCartRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Order::class) ?? false;
    }

    public function rules(): array
    {
        $companyId = $this->user()?->company_id ?? 0;

        return [
            'cart_id' => ['nullable', Rule::exists('carts', 'id')->where('company_id', $companyId)],
            'currency' => ['nullable', 'string', 'max:3'],
            'shipping_cost' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'internal_notes' => ['nullable', 'string'],
            'shipping_address_text' => ['nullable', 'string'],
            'billing_address_text' => ['nullable', 'string'],
            'payment_method' => ['nullable', 'string', 'max:50'],
            'receipt_type' => ['nullable', 'string', Rule::in(ReceiptType::values())],
        ];
    }
}
