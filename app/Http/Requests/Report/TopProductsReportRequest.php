<?php

namespace App\Http\Requests\Report;

class TopProductsReportRequest extends BaseReportRequest
{
    public function rules(): array
    {
        return $this->commonRules();
    }
}
