<?php

namespace App\Http\Requests\Einvoice;

use Illuminate\Foundation\Http\FormRequest;

class UpsertCompanyEinvoiceConfigRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        return [
            'environment' => ['required', 'string', 'in:beta,production'],
            'sol_user' => ['required', 'string', 'max:50'],
            'sol_password' => ['required', 'string'],
            'certificate_path' => ['required', 'string'],
            'certificate_password' => ['nullable', 'string'],
            'client_id' => ['nullable', 'string'],
            'client_secret' => ['nullable', 'string'],
            'trade_name' => ['nullable', 'string', 'max:255'],
            'fiscal_ubigeo' => ['required', 'string', 'max:10'],
            'fiscal_department' => ['required', 'string', 'max:255'],
            'fiscal_province' => ['required', 'string', 'max:255'],
            'fiscal_district' => ['required', 'string', 'max:255'],
            'fiscal_address_line' => ['required', 'string', 'max:255'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
