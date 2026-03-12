<?php

namespace App\Services;

use App\Models\Address;
use App\Models\User;
use App\Support\CompanyContext;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class AddressService
{
    public function __construct(
        private ActivityLogService $activityLogService
    ) {}

    public function list(User $user, ?int $customerId = null, ?int $userId = null, ?string $type = null): LengthAwarePaginator
    {
        $query = Address::query()->forUser($user)->with(['company', 'customer', 'user']);

        if ($customerId !== null) {
            $query->forCustomer($customerId);
        }
        if ($userId !== null) {
            $query->forUserId($userId);
        }
        if ($type !== null) {
            $query->ofType($type);
        }

        $query->orderBy('is_default', 'desc')->orderBy('created_at', 'desc');

        return $query->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): Address
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);

        if (! empty($data['is_default'])) {
            $this->unsetDefaultForSameOwnerAndType(
                $data['company_id'],
                $data['customer_id'] ?? null,
                $data['user_id'] ?? null,
                $data['type']
            );
        }

        $address = Address::create($data);
        $this->activityLogService->log($address->company_id, request()->user()?->id, 'Address', 'create', Address::class, $address->id, null, $address->toArray());

        return $address;
    }

    public function update(Address $address, array $data): Address
    {
        if (! empty($data['is_default'])) {
            $this->unsetDefaultForSameOwnerAndType(
                $address->company_id,
                $data['customer_id'] ?? $address->customer_id,
                $data['user_id'] ?? $address->user_id,
                $data['type'] ?? $address->type
            );
        }

        $old = $address->toArray();
        $address->update($data);
        $address->refresh();
        $this->activityLogService->log($address->company_id, request()->user()?->id, 'Address', 'update', Address::class, $address->id, $old, $address->toArray());

        return $address->fresh();
    }

    public function destroy(Address $address): void
    {
        $old = $address->toArray();
        $address->delete();
        $this->activityLogService->log($address->company_id, request()->user()?->id, 'Address', 'delete', Address::class, $address->id, $old, null);
    }

    private function unsetDefaultForSameOwnerAndType(
        int $companyId,
        ?int $customerId,
        ?int $userId,
        string $type
    ): void {
        $query = Address::query()
            ->where('company_id', $companyId)
            ->where('type', $type)
            ->where('is_default', true);

        if ($customerId !== null) {
            $query->where('customer_id', $customerId);
        } else {
            $query->whereNull('customer_id');
        }
        if ($userId !== null) {
            $query->where('user_id', $userId);
        } else {
            $query->whereNull('user_id');
        }

        $query->update(['is_default' => false]);
    }
}
