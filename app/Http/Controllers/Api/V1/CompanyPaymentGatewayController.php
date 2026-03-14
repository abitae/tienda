<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\CompanyPaymentGateway\StoreCompanyPaymentGatewayRequest;
use App\Http\Requests\CompanyPaymentGateway\UpdateCompanyPaymentGatewayRequest;
use App\Http\Resources\CompanyPaymentGatewayResource;
use App\Models\CompanyPaymentGateway;
use App\Support\ApiResponse;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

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
        $data['company_id'] = $companyId;
        $gateway = $this->withinCompanyGatewayLock($companyId, function () use ($companyId, $data) {
            if (($data['is_enabled'] ?? false) === true) {
                $this->deactivateOtherCompanyGateways($companyId);
                $data['is_default'] = true;
            } elseif (($data['is_default'] ?? false) === true) {
                CompanyPaymentGateway::where('company_id', $companyId)->where('is_default', true)->update(['is_default' => false]);
            }

            $gateway = CompanyPaymentGateway::create($data);
            $this->assertSingleEnabledGateway($companyId);

            return $gateway;
        });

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
        $company_payment_gateway = $this->withinCompanyGatewayLock($company_payment_gateway->company_id, function () use ($company_payment_gateway, $data) {
            if (array_key_exists('extra_config', $data)) {
                $data['extra_config'] = array_replace($company_payment_gateway->extra_config ?? [], $data['extra_config'] ?? []);
            }
            if (($data['is_enabled'] ?? $company_payment_gateway->is_enabled) === true) {
                $this->deactivateOtherCompanyGateways($company_payment_gateway->company_id, $company_payment_gateway->id);
                $data['is_default'] = true;
            } elseif (($data['is_default'] ?? false) === true) {
                CompanyPaymentGateway::where('company_id', $company_payment_gateway->company_id)
                    ->where('id', '!=', $company_payment_gateway->id)
                    ->where('is_default', true)
                    ->update(['is_default' => false]);
            }
            $company_payment_gateway->update($data);
            $this->assertSingleEnabledGateway($company_payment_gateway->company_id);

            return $company_payment_gateway->fresh();
        });

        return ApiResponse::success(new CompanyPaymentGatewayResource($company_payment_gateway->load('paymentGateway')), 'OK', 200);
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
        $company_payment_gateway = $this->withinCompanyGatewayLock($company_payment_gateway->company_id, function () use ($company_payment_gateway) {
            $this->deactivateOtherCompanyGateways($company_payment_gateway->company_id, $company_payment_gateway->id);
            $company_payment_gateway->update(['is_default' => true, 'is_enabled' => true]);
            $this->assertSingleEnabledGateway($company_payment_gateway->company_id);

            return $company_payment_gateway->fresh();
        });

        return ApiResponse::success(new CompanyPaymentGatewayResource($company_payment_gateway->load('paymentGateway')), 'OK', 200);
    }

    public function toggleEnabled(CompanyPaymentGateway $company_payment_gateway): JsonResponse
    {
        $this->authorize('update', $company_payment_gateway);
        $company_payment_gateway = $this->withinCompanyGatewayLock($company_payment_gateway->company_id, function () use ($company_payment_gateway) {
            $nextEnabled = ! $company_payment_gateway->is_enabled;
            if ($nextEnabled) {
                $this->deactivateOtherCompanyGateways($company_payment_gateway->company_id, $company_payment_gateway->id);
            }
            $company_payment_gateway->update([
                'is_enabled' => $nextEnabled,
                'is_default' => $nextEnabled ? true : false,
            ]);
            $this->assertSingleEnabledGateway($company_payment_gateway->company_id);

            return $company_payment_gateway->fresh();
        });

        return ApiResponse::success(new CompanyPaymentGatewayResource($company_payment_gateway->load('paymentGateway')), 'OK', 200);
    }

    private function deactivateOtherCompanyGateways(int $companyId, ?int $exceptId = null): void
    {
        CompanyPaymentGateway::query()
            ->where('company_id', $companyId)
            ->when($exceptId !== null, fn ($query) => $query->where('id', '!=', $exceptId))
            ->update([
                'is_enabled' => false,
                'is_default' => false,
            ]);
    }

    private function withinCompanyGatewayLock(int $companyId, Closure $callback): mixed
    {
        return DB::transaction(function () use ($companyId, $callback) {
            CompanyPaymentGateway::query()
                ->where('company_id', $companyId)
                ->lockForUpdate()
                ->get(['id']);

            return $callback();
        });
    }

    private function assertSingleEnabledGateway(int $companyId): void
    {
        $enabledCount = CompanyPaymentGateway::query()
            ->where('company_id', $companyId)
            ->where('is_enabled', true)
            ->count();

        if ($enabledCount > 1) {
            throw new \RuntimeException('Only one company payment gateway can be enabled at the same time.');
        }
    }
}
