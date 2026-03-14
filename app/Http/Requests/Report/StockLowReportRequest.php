<?php

namespace App\Http\Requests\Report;

class StockLowReportRequest extends BaseReportRequest
{
    public function rules(): array
    {
        return $this->commonRules();
    }
}
