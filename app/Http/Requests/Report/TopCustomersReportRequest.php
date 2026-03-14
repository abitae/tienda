<?php

namespace App\Http\Requests\Report;

class TopCustomersReportRequest extends BaseReportRequest
{
    public function rules(): array
    {
        return $this->commonRules();
    }
}
