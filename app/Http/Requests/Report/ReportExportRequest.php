<?php

namespace App\Http\Requests\Report;

use App\Enums\FulfillmentStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use Illuminate\Validation\Rule;

class ReportExportRequest extends BaseReportRequest
{
    public function rules(): array
    {
        return array_merge($this->commonRules(), [
            'status' => ['nullable', 'string', Rule::in(OrderStatus::values())],
            'payment_status' => ['nullable', 'string', Rule::in(PaymentStatus::values())],
            'fulfillment_status' => ['nullable', 'string', Rule::in(FulfillmentStatus::values())],
            'customer_id' => ['nullable', 'integer', $this->customerExistsRule()],
        ]);
    }
}
