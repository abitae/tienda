<?php

namespace App\Http\Requests\Dashboard;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class DashboardSummaryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewDashboard') ?? false;
    }

    public function rules(): array
    {
        $companyId = $this->user()?->isSuperAdmin() ? null : $this->user()?->company_id;

        return [
            'from_date' => ['nullable', 'date'],
            'to_date' => ['nullable', 'date'],
            'branch_id' => [
                'nullable',
                'integer',
                Rule::exists('branches', 'id')
                    ->when($companyId !== null, fn ($rule) => $rule->where('company_id', $companyId)),
            ],
        ];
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
