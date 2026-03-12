<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BranchPaymentGatewayResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'branch_id' => $this->branch_id,
            'company_payment_gateway_id' => $this->company_payment_gateway_id,
            'payment_gateway' => $this->whenLoaded('paymentGateway', fn () => new PaymentGatewayResource($this->paymentGateway)),
            'company_payment_gateway' => $this->whenLoaded('companyPaymentGateway', fn () => new CompanyPaymentGatewayResource($this->companyPaymentGateway)),
            'is_enabled' => $this->is_enabled,
            'is_default' => $this->is_default,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
