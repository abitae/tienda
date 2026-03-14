<?php

namespace App\Http\Requests\CompanyPaymentGateway;

use App\Enums\PaymentGatewayCode;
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
        $gatewayCode = $this->route('company_payment_gateway')?->paymentGateway?->code;

        $rules = [
            'environment' => ['sometimes', 'string', Rule::in(PaymentGatewayEnvironment::values())],
            'public_key' => ['nullable', 'string', 'max:500'],
            'secret_key' => ['nullable', 'string'],
            'access_token' => ['nullable', 'string'],
            'api_key' => ['nullable', 'string', 'max:500'],
            'merchant_code' => ['nullable', 'string', 'max:100'],
            'hash_key' => ['nullable', 'string'],
            'webhook_secret' => ['nullable', 'string'],
            'webhook_url' => ['nullable', 'string', 'url', 'max:500'],
            'extra_config' => ['nullable', 'array'],
            'extra_config.integration_mode' => ['nullable', 'string', Rule::in(['checkout'])],
            'extra_config.currency' => ['nullable', 'string', 'size:3'],
            'extra_config.payment_methods' => ['nullable', 'array'],
            'extra_config.payment_methods.*' => ['string', Rule::in(['cards', 'yape', 'pagoefectivo'])],
            'extra_config.installments_enabled' => ['nullable', 'boolean'],
            'extra_config.installments_max' => ['nullable', 'integer', 'min:0', 'max:36'],
            'extra_config.commerce_name' => ['nullable', 'string', 'max:120'],
            'extra_config.success_url' => ['nullable', 'string', 'url', 'max:500'],
            'extra_config.pending_url' => ['nullable', 'string', 'url', 'max:500'],
            'extra_config.rsa_id' => ['nullable', 'string', 'max:120'],
            'extra_config.rsa_public_key' => ['nullable', 'string'],
            'extra_config.embed_checkout' => ['nullable', 'boolean'],
            'extra_config.appearance' => ['nullable', 'array'],
            'extra_config.appearance.theme' => ['nullable', 'string', Rule::in(['default'])],
            'extra_config.appearance.menu_type' => ['nullable', 'string', Rule::in(['sidebar', 'sliderTop', 'select'])],
            'extra_config.appearance.button_card_pay_text' => ['nullable', 'string', 'max:60'],
            'extra_config.appearance.logo_url' => ['nullable', 'string', 'url', 'max:500'],
            'extra_config.appearance.show_culqi_logo' => ['nullable', 'boolean'],
            'extra_config.appearance.show_banner' => ['nullable', 'boolean'],
            'extra_config.appearance.show_tool_bar_amount' => ['nullable', 'boolean'],
            'extra_config.appearance.show_email' => ['nullable', 'boolean'],
            'is_enabled' => ['sometimes', 'boolean'],
            'is_default' => ['sometimes', 'boolean'],
        ];

        if ($gatewayCode === PaymentGatewayCode::CULQI) {
            $rules['public_key'][] = 'required_without_all:access_token,api_key,merchant_code,hash_key';
            $rules['secret_key'][] = 'required_without_all:access_token,api_key,merchant_code,hash_key';
            $rules['extra_config.integration_mode'][] = 'required';
            $rules['extra_config.currency'][] = 'required';
            $rules['extra_config.payment_methods'][] = 'required';
            $rules['extra_config.commerce_name'][] = 'required';
            $rules['extra_config.rsa_id'][] = 'required';
        }

        return $rules;
    }

    protected function prepareForValidation(): void
    {
        $extraConfig = $this->input('extra_config', []);
        if (is_array($extraConfig) && $extraConfig !== []) {
            $extraConfig['payment_methods'] = array_values(array_unique(array_filter(
                (array) ($extraConfig['payment_methods'] ?? []),
                fn ($value) => is_string($value) && $value !== ''
            )));

            if (isset($extraConfig['appearance']) && is_array($extraConfig['appearance'])) {
                $extraConfig['appearance'] = array_filter($extraConfig['appearance'], fn ($value) => $value !== null && $value !== '');
            }

            $this->merge(['extra_config' => $extraConfig]);
        }
    }
}
