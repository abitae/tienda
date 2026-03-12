<?php

namespace App\Http\Requests\CompanyPaymentGateway;

use App\Enums\PaymentGatewayCode;
use App\Enums\PaymentGatewayEnvironment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCompanyPaymentGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        $companyId = $this->user()?->isSuperAdmin() ? $this->input('company_id') : $this->user()?->company_id;
        $gatewayId = $this->input('payment_gateway_id');
        $gateway = $gatewayId ? \App\Models\PaymentGateway::find($gatewayId) : null;

        $rules = [
            'company_id' => [
                Rule::requiredIf(fn () => $this->user()?->isSuperAdmin() ?? false),
                'integer',
                Rule::exists('companies', 'id'),
            ],
            'payment_gateway_id' => ['required', 'integer', Rule::exists('payment_gateways', 'id')],
            'environment' => ['required', 'string', Rule::in(PaymentGatewayEnvironment::values())],
            'public_key' => ['nullable', 'string', 'max:500'],
            'secret_key' => ['nullable', 'string'],
            'access_token' => ['nullable', 'string'],
            'api_key' => ['nullable', 'string', 'max:500'],
            'merchant_code' => ['nullable', 'string', 'max:100'],
            'hash_key' => ['nullable', 'string'],
            'webhook_url' => ['nullable', 'string', 'url', 'max:500'],
            'is_enabled' => ['boolean'],
            'is_default' => ['boolean'],
        ];

        if ($gateway) {
            if ($gateway->code === PaymentGatewayCode::CULQI) {
                $rules['public_key'][] = 'required_with:secret_key';
                $rules['secret_key'][] = 'nullable';
            }
            if ($gateway->code === PaymentGatewayCode::IZIPAY) {
                $rules['merchant_code'][] = 'nullable';
                $rules['api_key'][] = 'nullable';
                $rules['hash_key'][] = 'nullable';
            }
            if ($gateway->code === PaymentGatewayCode::MERCADOPAGO) {
                $rules['access_token'][] = 'nullable';
            }
        }

        return $rules;
    }

    protected function prepareForValidation(): void
    {
        if (!$this->user()?->isSuperAdmin() && $this->user()?->company_id) {
            $this->merge(['company_id' => $this->user()->company_id]);
        }
    }
}
