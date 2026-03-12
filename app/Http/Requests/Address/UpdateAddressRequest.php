<?php

namespace App\Http\Requests\Address;

use App\Models\Address;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAddressRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('address')) ?? false;
    }

    public function rules(): array
    {
        $address = $this->route('address');
        $companyId = $address->company_id;

        return [
            'type' => ['sometimes', 'required', 'string', 'in:shipping,billing,personal'],
            'recipient_name' => ['sometimes', 'required', 'string', 'max:255'],
            'phone' => ['sometimes', 'required', 'string', 'max:50'],
            'country' => ['sometimes', 'required', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'city' => ['sometimes', 'required', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'address_line_1' => ['sometimes', 'required', 'string', 'max:500'],
            'address_line_2' => ['nullable', 'string', 'max:500'],
            'reference' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'is_default' => ['nullable', 'boolean'],
            'customer_id' => [
                'nullable',
                'exists:customers,id',
                Rule::exists('customers', 'id')->where('company_id', $companyId),
            ],
            'user_id' => [
                'nullable',
                'exists:users,id',
                Rule::exists('users', 'id')->where('company_id', $companyId),
            ],
        ];
    }
}
