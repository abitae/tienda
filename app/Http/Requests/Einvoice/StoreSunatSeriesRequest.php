<?php

namespace App\Http\Requests\Einvoice;

use App\Enums\SunatDocumentType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSunatSeriesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        $companyId = $this->user()?->company_id ?? 0;

        return [
            'branch_id' => ['required', Rule::exists('branches', 'id')->where('company_id', $companyId)],
            'document_type' => ['required', 'string', Rule::in(SunatDocumentType::values())],
            'series' => ['required', 'string', 'max:20'],
            'next_correlative' => ['nullable', 'integer', 'min:1'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
