<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Einvoice\UpsertCompanyEinvoiceConfigRequest;
use App\Http\Resources\CompanyEinvoiceConfigResource;
use App\Models\CompanyEinvoiceConfig;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class CompanyEinvoiceConfigController extends Controller
{
    public function show(): JsonResponse
    {
        $config = CompanyEinvoiceConfig::firstOrNew([
            'company_id' => request()->user()->company_id,
        ]);

        if ($config->exists) {
            $this->authorize('view', $config);
        }

        return ApiResponse::success(new CompanyEinvoiceConfigResource($config), 'OK', 200);
    }

    public function upsert(UpsertCompanyEinvoiceConfigRequest $request): JsonResponse
    {
        $config = CompanyEinvoiceConfig::updateOrCreate(
            ['company_id' => $request->user()->company_id],
            $request->validated()
        );

        $this->authorize('update', $config);

        return ApiResponse::success(new CompanyEinvoiceConfigResource($config), 'E-invoice config saved', 200);
    }
}
