<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentWebhookResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $base = [
            'id' => $this->id,
            'payment_gateway_id' => $this->payment_gateway_id,
            'provider_event' => $this->provider_event,
            'provider_reference' => $this->provider_reference,
            'status' => $this->status,
            'processed_at' => $this->processed_at?->toIso8601String(),
            'error_message' => $this->error_message,
            'created_at' => $this->created_at?->toIso8601String(),
        ];

        if ($request->routeIs('*.show')) {
            $base['headers'] = $this->headers;
            $base['payload'] = $this->payload;
        }

        $base['payment_gateway'] = $this->whenLoaded('paymentGateway', fn () => new PaymentGatewayResource($this->paymentGateway));

        return $base;
    }
}
