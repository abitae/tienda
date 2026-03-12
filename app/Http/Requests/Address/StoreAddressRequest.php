<?php

namespace App\Http\Requests\Address;

use App\Models\Address;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAddressRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Address::class) ?? false;
    }

    public function rules(): array
    {
        $user = $this->user();
        $companyId = $user?->isSuperAdmin() ? $this->input('company_id') : $user?->company_id;

        $rules = [
            'type' => ['required', 'string', 'in:shipping,billing,personal'],
            'recipient_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:50'],
            'country' => ['required', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'city' => ['required', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'address_line_1' => ['required', 'string', 'max:500'],
            'address_line_2' => ['nullable', 'string', 'max:500'],
            'reference' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'is_default' => ['nullable', 'boolean'],
            'customer_id' => [
                'nullable',
                'required_without:user_id',
                'exists:customers,id',
                Rule::exists('customers', 'id')->where('company_id', $companyId),
            ],
            'user_id' => [
                'nullable',
                'required_without:customer_id',
                'exists:users,id',
                Rule::exists('users', 'id')->where('company_id', $companyId),
            ],
        ];

        if ($user?->isSuperAdmin()) {
            $rules['company_id'] = ['required', 'exists:companies,id'];
        }

        return $rules;
    }
}
