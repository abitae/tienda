<?php

namespace App\Http\Requests\BranchPaymentGateway;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBranchPaymentGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('branch_payment_gateway')) ?? false;
    }

    public function rules(): array
    {
        return [
            'is_enabled' => ['sometimes', 'boolean'],
            'is_default' => ['sometimes', 'boolean'],
        ];
    }
}
