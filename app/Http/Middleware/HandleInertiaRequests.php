<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => Auth::guard('web')->user(),
            ],
            'storefrontAuth' => [
                'account' => $this->storefrontAccountPayload(),
                'customer' => $this->storefrontCustomerPayload(),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'status' => fn () => $request->session()->get('status'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    private function storefrontAccountPayload(): ?array
    {
        $account = Auth::guard('customer')->user();

        if (! $account) {
            return null;
        }

        return [
            'id' => $account->id,
            'email' => $account->email,
            'avatar' => $account->avatar,
            'provider' => $account->provider,
            'is_active' => (bool) $account->is_active,
        ];
    }

    private function storefrontCustomerPayload(): ?array
    {
        /** @var \App\Models\CustomerAccount|null $account */
        $account = Auth::guard('customer')->user();
        $customer = $account?->customer;

        if (! $customer) {
            return null;
        }

        return [
            'id' => $customer->id,
            'display_name' => $customer->displayName(),
            'first_name' => $customer->first_name,
            'last_name' => $customer->last_name,
            'business_name' => $customer->business_name,
            'email' => $customer->email,
            'phone' => $customer->phone,
            'document_type' => $customer->document_type,
            'document_number' => $customer->document_number,
        ];
    }
}
