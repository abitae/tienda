<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Address\StoreAddressRequest;
use App\Http\Requests\Address\UpdateAddressRequest;
use App\Http\Resources\AddressResource;
use App\Models\Address;
use App\Services\AddressService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AddressController extends Controller
{
    public function __construct(
        private AddressService $addressService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Address::class);
        $customerId = $request->integer('customer_id') ?: null;
        $userId = $request->integer('user_id') ?: null;
        $type = $request->string('type')->trim()->toString() ?: null;
        $result = $this->addressService->list($request->user(), $customerId, $userId, $type);

        return ApiResponse::success(AddressResource::collection($result), 'OK', 200);
    }

    public function store(StoreAddressRequest $request): JsonResponse
    {
        $address = $this->addressService->store($request->validated(), $request->user());

        return ApiResponse::success(new AddressResource($address), 'Address created', 201);
    }

    public function show(Address $address): JsonResponse
    {
        $this->authorize('view', $address);

        return ApiResponse::success(new AddressResource($address), 'OK', 200);
    }

    public function update(UpdateAddressRequest $request, Address $address): JsonResponse
    {
        $this->authorize('update', $address);
        $address = $this->addressService->update($address, $request->validated());

        return ApiResponse::success(new AddressResource($address), 'Address updated', 200);
    }

    public function destroy(Address $address): JsonResponse
    {
        $this->authorize('delete', $address);
        $this->addressService->destroy($address);

        return ApiResponse::success(null, 'Address deleted', 200);
    }
}
