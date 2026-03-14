<?php

namespace App\Http\Requests\Report;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

abstract class BaseReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewReports') ?? false;
    }

    protected function commonRules(): array
    {
        return [
            'from_date' => ['nullable', 'date'],
            'to_date' => ['nullable', 'date'],
            'branch_id' => ['nullable', 'integer', $this->branchExistsRule()],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:100'],
        ];
    }

    protected function branchExistsRule(): \Illuminate\Validation\Rules\Exists
    {
        $companyId = $this->user()?->isSuperAdmin() ? null : $this->user()?->company_id;

        return Rule::exists('branches', 'id')
            ->when($companyId !== null, fn ($rule) => $rule->where('company_id', $companyId));
    }

    protected function customerExistsRule(): \Illuminate\Validation\Rules\Exists
    {
        $companyId = $this->user()?->isSuperAdmin() ? null : $this->user()?->company_id;

        return Rule::exists('customers', 'id')
            ->when($companyId !== null, fn ($rule) => $rule->where('company_id', $companyId));
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $fromDate = $this->input('from_date');
            $toDate = $this->input('to_date');

            if ($fromDate && $toDate && $fromDate > $toDate) {
                $validator->errors()->add('to_date', 'The to_date must be greater than or equal to from_date.');
            }
        });
    }
}
