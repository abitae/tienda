<?php

namespace App\Http\Requests\PaymentIntent;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreatePaymentIntentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        $companyId = $this->user()?->company_id;
        if ($this->user()?->isSuperAdmin()) {
            $companyId = $this->input('company_id') ?: null;
        }
        $orderExists = Rule::exists('orders', 'id');
        if ($companyId !== null) {
            $orderExists = $orderExists->where('company_id', $companyId);
        }

        return [
            'order_id' => ['required', 'integer', $orderExists],
            'return_url' => ['nullable', 'string', 'url', 'max:500'],
            'metadata' => ['nullable', 'array'],
        ];
    }
}
