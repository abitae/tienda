<?php

namespace App\Http\Requests\Report;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use Illuminate\Validation\Rule;

class SalesReportRequest extends BaseReportRequest
{
    public function rules(): array
    {
        return array_merge($this->commonRules(), [
            'status' => ['nullable', 'string', Rule::in(OrderStatus::values())],
            'payment_status' => ['nullable', 'string', Rule::in(PaymentStatus::values())],
        ]);
    }
}
