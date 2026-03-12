<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Company\StoreCompanyRequest;
use App\Http\Requests\Company\UpdateCompanyRequest;
use App\Http\Resources\CompanyResource;
use App\Models\Company;
use App\Services\CompanyService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class CompanyController extends Controller
{
    public function __construct(
        private CompanyService $companyService
    ) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Company::class);
        $result = $this->companyService->list(request()->user());

        return ApiResponse::success(CompanyResource::collection($result), 'OK', 200);
    }

    public function store(StoreCompanyRequest $request): JsonResponse
    {
        $company = $this->companyService->store($request->validated());

        return ApiResponse::success(new CompanyResource($company), 'Company created', 201);
    }

    public function show(Company $company): JsonResponse
    {
        $this->authorize('view', $company);

        return ApiResponse::success(new CompanyResource($company), 'OK', 200);
    }

    public function update(UpdateCompanyRequest $request, Company $company): JsonResponse
    {
        $company = $this->companyService->update($company, $request->validated());

        return ApiResponse::success(new CompanyResource($company), 'Company updated', 200);
    }
}
