<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaymentGatewayResource;
use App\Models\PaymentGateway;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class PaymentGatewayController extends Controller
{
    public function index(): JsonResponse
    {
        $this->authorize('viewAny', PaymentGateway::class);
        $gateways = PaymentGateway::where('is_active', true)->orderBy('name')->get();

        return ApiResponse::success(PaymentGatewayResource::collection($gateways), 'OK', 200);
    }
}
