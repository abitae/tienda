<?php

namespace App\Http\Requests\Einvoice;

use App\Enums\SunatDocumentType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSunatSeriesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        $series = $this->route('sunat_series');

        return [
            'branch_id' => ['nullable', Rule::exists('branches', 'id')->where('company_id', $series->company_id)],
            'document_type' => ['nullable', 'string', Rule::in(SunatDocumentType::values())],
            'series' => ['nullable', 'string', 'max:20'],
            'next_correlative' => ['nullable', 'integer', 'min:1'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
