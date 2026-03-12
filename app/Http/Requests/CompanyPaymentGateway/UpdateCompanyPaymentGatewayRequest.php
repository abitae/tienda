<?php

namespace App\Http\Requests\CompanyPaymentGateway;

use App\Enums\PaymentGatewayEnvironment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCompanyPaymentGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('company_payment_gateway')) ?? false;
    }

    public function rules(): array
    {
        return [
            'environment' => ['sometimes', 'string', Rule::in(PaymentGatewayEnvironment::values())],
            'public_key' => ['nullable', 'string', 'max:500'],
            'secret_key' => ['nullable', 'string'],
            'access_token' => ['nullable', 'string'],
            'api_key' => ['nullable', 'string', 'max:500'],
            'merchant_code' => ['nullable', 'string', 'max:100'],
            'hash_key' => ['nullable', 'string'],
            'webhook_url' => ['nullable', 'string', 'url', 'max:500'],
            'is_enabled' => ['sometimes', 'boolean'],
            'is_default' => ['sometimes', 'boolean'],
        ];
    }
}
