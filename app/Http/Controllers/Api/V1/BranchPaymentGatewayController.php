<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\BranchPaymentGateway\StoreBranchPaymentGatewayRequest;
use App\Http\Requests\BranchPaymentGateway\UpdateBranchPaymentGatewayRequest;
use App\Http\Resources\BranchPaymentGatewayResource;
use App\Models\BranchPaymentGateway;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BranchPaymentGatewayController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', BranchPaymentGateway::class);
        $query = BranchPaymentGateway::query()->forUser($request->user())->with(['paymentGateway', 'companyPaymentGateway']);
        if ($request->filled('branch_id')) {
            $query->where('branch_id', $request->integer('branch_id'));
        }
        if ($request->filled('company_id') && $request->user()->isSuperAdmin()) {
            $query->where('company_id', $request->integer('company_id'));
        }
        $result = $query->orderBy('id')->paginate($request->integer('per_page', 15));

        return ApiResponse::success(BranchPaymentGatewayResource::collection($result), 'OK', 200);
    }

    public function store(StoreBranchPaymentGatewayRequest $request): JsonResponse
    {
        $data = $request->validated();
        $companyId = $data['company_id'] ?? $request->user()->company_id;
        $data['company_id'] = $companyId;
        $data['payment_gateway_id'] = \App\Models\CompanyPaymentGateway::findOrFail($data['company_payment_gateway_id'])->payment_gateway_id;
        if (($data['is_default'] ?? false) === true) {
            BranchPaymentGateway::where('branch_id', $data['branch_id'])->where('is_default', true)->update(['is_default' => false]);
        }
        $gateway = BranchPaymentGateway::create($data);

        return ApiResponse::success(new BranchPaymentGatewayResource($gateway->load(['paymentGateway', 'companyPaymentGateway'])), 'Branch payment gateway created', 201);
    }

    public function show(BranchPaymentGateway $branch_payment_gateway): JsonResponse
    {
        $this->authorize('view', $branch_payment_gateway);

        return ApiResponse::success(new BranchPaymentGatewayResource($branch_payment_gateway->load(['paymentGateway', 'companyPaymentGateway'])), 'OK', 200);
    }

    public function update(UpdateBranchPaymentGatewayRequest $request, BranchPaymentGateway $branch_payment_gateway): JsonResponse
    {
        $data = $request->validated();
        if (($data['is_default'] ?? false) === true) {
            BranchPaymentGateway::where('branch_id', $branch_payment_gateway->branch_id)
                ->where('id', '!=', $branch_payment_gateway->id)
                ->where('is_default', true)
                ->update(['is_default' => false]);
        }
        $branch_payment_gateway->update($data);

        return ApiResponse::success(new BranchPaymentGatewayResource($branch_payment_gateway->fresh()->load(['paymentGateway', 'companyPaymentGateway'])), 'OK', 200);
    }

    public function destroy(BranchPaymentGateway $branch_payment_gateway): JsonResponse
    {
        $this->authorize('delete', $branch_payment_gateway);
        $branch_payment_gateway->delete();

        return ApiResponse::success(null, 'Deleted', 200);
    }

    public function setDefault(BranchPaymentGateway $branch_payment_gateway): JsonResponse
    {
        $this->authorize('update', $branch_payment_gateway);
        BranchPaymentGateway::where('branch_id', $branch_payment_gateway->branch_id)->where('is_default', true)->update(['is_default' => false]);
        $branch_payment_gateway->update(['is_default' => true]);

        return ApiResponse::success(new BranchPaymentGatewayResource($branch_payment_gateway->fresh()->load(['paymentGateway', 'companyPaymentGateway'])), 'OK', 200);
    }

    public function toggleEnabled(BranchPaymentGateway $branch_payment_gateway): JsonResponse
    {
        $this->authorize('update', $branch_payment_gateway);
        $branch_payment_gateway->update(['is_enabled' => !$branch_payment_gateway->is_enabled]);

        return ApiResponse::success(new BranchPaymentGatewayResource($branch_payment_gateway->fresh()->load(['paymentGateway', 'companyPaymentGateway'])), 'OK', 200);
    }
}
