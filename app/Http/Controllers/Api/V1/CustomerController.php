<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreCustomerRequest;
use App\Http\Requests\Customer\UpdateCustomerRequest;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use App\Services\CustomerService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class CustomerController extends Controller
{
    public function __construct(
        private CustomerService $customerService
    ) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Customer::class);
        $result = $this->customerService->list(request()->user());

        return ApiResponse::success(CustomerResource::collection($result), 'OK', 200);
    }

    public function store(StoreCustomerRequest $request): JsonResponse
    {
        $customer = $this->customerService->store($request->validated(), $request->user());

        return ApiResponse::success(new CustomerResource($customer), 'Customer created', 201);
    }

    public function show(Customer $customer): JsonResponse
    {
        $this->authorize('view', $customer);
        $customer->load(['addresses']);

        return ApiResponse::success(new CustomerResource($customer), 'OK', 200);
    }

    public function update(UpdateCustomerRequest $request, Customer $customer): JsonResponse
    {
        $this->authorize('update', $customer);
        $customer = $this->customerService->update($customer, $request->validated());

        return ApiResponse::success(new CustomerResource($customer), 'Customer updated', 200);
    }

    public function destroy(Customer $customer): JsonResponse
    {
        $this->authorize('delete', $customer);
        $this->customerService->destroy($customer);

        return ApiResponse::success(null, 'Customer deleted', 200);
    }
}
