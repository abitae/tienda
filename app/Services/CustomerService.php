<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\User;
use App\Support\CompanyContext;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class CustomerService
{
    public function __construct(
        private ActivityLogService $activityLogService
    ) {}

    public function list(User $user): LengthAwarePaginator
    {
        $query = Customer::query()
            ->forUser($user)
            ->with(['company', 'user']);

        if (request()->boolean('active_only')) {
            $query->active();
        }

        $term = request()->string('search')->trim();
        if ($term->isNotEmpty()) {
            $query->whereSearch($term->toString());
        }

        $query->orderBy('last_name')->orderBy('first_name');

        return $query->paginate(request()->integer('per_page', 15));
    }

    public function store(array $data, User $user): Customer
    {
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null);

        $customer = Customer::create($data);
        $this->activityLogService->log($customer->company_id, $user->id, 'Customer', 'create', Customer::class, $customer->id, null, $customer->toArray());

        return $customer;
    }

    public function update(Customer $customer, array $data): Customer
    {
        $old = $customer->toArray();
        $customer->update($data);
        $customer->refresh();
        $this->activityLogService->log($customer->company_id, request()->user()?->id, 'Customer', 'update', Customer::class, $customer->id, $old, $customer->toArray());

        return $customer->fresh();
    }

    public function destroy(Customer $customer): void
    {
        $old = $customer->toArray();
        $customer->delete();
        $this->activityLogService->log($customer->company_id, request()->user()?->id, 'Customer', 'delete', Customer::class, $customer->id, $old, null);
    }
}
