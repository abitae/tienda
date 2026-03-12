<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\Payments\PaymentWebhookService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function __construct(
        private PaymentWebhookService $webhookService
    ) {}

    public function culqi(Request $request): JsonResponse
    {
        return $this->receive('culqi', $request);
    }

    public function izipay(Request $request): JsonResponse
    {
        return $this->receive('izipay', $request);
    }

    public function mercadopago(Request $request): JsonResponse
    {
        return $this->receive('mercadopago', $request);
    }

    private function receive(string $gatewayCode, Request $request): JsonResponse
    {
        try {
            $headers = $request->headers->all();
            $payload = $request->all();
            if (empty($payload) && $request->getContent()) {
                $payload = json_decode($request->getContent(), true) ?? [];
            }
            $this->webhookService->receive($gatewayCode, $headers, $payload);
            return response()->json(['received' => true], 200);
        } catch (\Throwable $e) {
            Log::error("Webhook {$gatewayCode} error", ['message' => $e->getMessage()]);
            return response()->json(['received' => false, 'error' => 'Processing error'], 500);
        }
    }
}
