<?php

namespace App\Http\Requests\Report;

class SalesByBranchReportRequest extends BaseReportRequest
{
    public function rules(): array
    {
        return $this->commonRules();
    }
}
