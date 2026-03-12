<?php

namespace App\Http\Requests\BranchPaymentGateway;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBranchPaymentGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        $user = $this->user();
        $companyId = $user?->isSuperAdmin() ? $this->input('company_id') : $user?->company_id;

        return [
            'company_id' => [
                Rule::requiredIf(fn () => $user?->isSuperAdmin() ?? false),
                'integer',
                Rule::exists('companies', 'id'),
            ],
            'branch_id' => [
                'required',
                'integer',
                Rule::exists('branches', 'id')->where('company_id', $companyId ?? 0),
            ],
            'company_payment_gateway_id' => [
                'required',
                'integer',
                Rule::exists('company_payment_gateways', 'id')->where('company_id', $companyId ?? 0),
            ],
            'is_enabled' => ['boolean'],
            'is_default' => ['boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->user() && !$this->user()?->isSuperAdmin() && $this->user()?->company_id) {
            $this->merge(['company_id' => $this->user()->company_id]);
        }
    }
}
