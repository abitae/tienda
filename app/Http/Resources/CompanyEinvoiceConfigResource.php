<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompanyEinvoiceConfigResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'environment' => $this->environment,
            'sol_user' => $this->sol_user,
            'certificate_path' => $this->certificate_path,
            'client_id' => $this->client_id,
            'trade_name' => $this->trade_name,
            'fiscal_ubigeo' => $this->fiscal_ubigeo,
            'fiscal_department' => $this->fiscal_department,
            'fiscal_province' => $this->fiscal_province,
            'fiscal_district' => $this->fiscal_district,
            'fiscal_address_line' => $this->fiscal_address_line,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
