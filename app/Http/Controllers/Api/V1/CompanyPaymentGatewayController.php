<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\CompanyPaymentGateway\StoreCompanyPaymentGatewayRequest;
use App\Http\Requests\CompanyPaymentGateway\UpdateCompanyPaymentGatewayRequest;
use App\Http\Resources\CompanyPaymentGatewayResource;
use App\Models\CompanyPaymentGateway;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CompanyPaymentGatewayController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', CompanyPaymentGateway::class);
        $query = CompanyPaymentGateway::query()->forUser($request->user())->with('paymentGateway');
        if ($request->filled('payment_gateway_id')) {
            $query->where('payment_gateway_id', $request->integer('payment_gateway_id'));
        }
        if ($request->filled('environment')) {
            $query->where('environment', $request->input('environment'));
        }
        if ($request->filled('is_enabled')) {
            $query->where('is_enabled', $request->boolean('is_enabled'));
        }
        if ($request->filled('is_default')) {
            $query->where('is_default', $request->boolean('is_default'));
        }
        $result = $query->orderBy('id')->paginate($request->integer('per_page', 15));

        return ApiResponse::success(CompanyPaymentGatewayResource::collection($result), 'OK', 200);
    }

    public function store(StoreCompanyPaymentGatewayRequest $request): JsonResponse
    {
        $data = $request->validated();
        $companyId = $data['company_id'] ?? $request->user()->company_id;
        if (($data['is_default'] ?? false) === true) {
            CompanyPaymentGateway::where('company_id', $companyId)->where('is_default', true)->update(['is_default' => false]);
        }
        $data['company_id'] = $companyId;
        $gateway = CompanyPaymentGateway::create($data);

        return ApiResponse::success(new CompanyPaymentGatewayResource($gateway->load('paymentGateway')), 'Company payment gateway created', 201);
    }

    public function show(CompanyPaymentGateway $company_payment_gateway): JsonResponse
    {
        $this->authorize('view', $company_payment_gateway);

        return ApiResponse::success(new CompanyPaymentGatewayResource($company_payment_gateway->load('paymentGateway')), 'OK', 200);
    }

    public function update(UpdateCompanyPaymentGatewayRequest $request, CompanyPaymentGateway $company_payment_gateway): JsonResponse
    {
        $data = $request->validated();
        if (($data['is_default'] ?? false) === true) {
            CompanyPaymentGateway::where('company_id', $company_payment_gateway->company_id)
                ->where('id', '!=', $company_payment_gateway->id)
                ->where('is_default', true)
                ->update(['is_default' => false]);
        }
        $company_payment_gateway->update($data);

        return ApiResponse::success(new CompanyPaymentGatewayResource($company_payment_gateway->fresh()->load('paymentGateway')), 'OK', 200);
    }

    public function destroy(CompanyPaymentGateway $company_payment_gateway): JsonResponse
    {
        $this->authorize('delete', $company_payment_gateway);
        $company_payment_gateway->delete();

        return ApiResponse::success(null, 'Deleted', 200);
    }

    public function setDefault(CompanyPaymentGateway $company_payment_gateway): JsonResponse
    {
        $this->authorize('update', $company_payment_gateway);
        CompanyPaymentGateway::where('company_id', $company_payment_gateway->company_id)->where('is_default', true)->update(['is_default' => false]);
        $company_payment_gateway->update(['is_default' => true]);

        return ApiResponse::success(new CompanyPaymentGatewayResource($company_payment_gateway->fresh()->load('paymentGateway')), 'OK', 200);
    }

    public function toggleEnabled(CompanyPaymentGateway $company_payment_gateway): JsonResponse
    {
        $this->authorize('update', $company_payment_gateway);
        $company_payment_gateway->update(['is_enabled' => !$company_payment_gateway->is_enabled]);

        return ApiResponse::success(new CompanyPaymentGatewayResource($company_payment_gateway->fresh()->load('paymentGateway')), 'OK', 200);
    }
}
