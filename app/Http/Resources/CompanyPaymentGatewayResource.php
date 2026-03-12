<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompanyPaymentGatewayResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $publicKey = $this->public_key;
        $maskedPublicKey = $publicKey ? (substr($publicKey, 0, 7) . '***') : null;

        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'payment_gateway_id' => $this->payment_gateway_id,
            'payment_gateway' => $this->whenLoaded('paymentGateway', fn () => new PaymentGatewayResource($this->paymentGateway)),
            'environment' => $this->environment,
            'public_key' => $maskedPublicKey,
            'webhook_url' => $this->webhook_url,
            'is_enabled' => $this->is_enabled,
            'is_default' => $this->is_default,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
