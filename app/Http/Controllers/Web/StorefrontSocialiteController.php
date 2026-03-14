<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomerAccount;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class StorefrontSocialiteController extends Controller
{
    public function __construct(
        private CartService $cartService
    ) {}

    public function redirect(string $provider): RedirectResponse
    {
        abort_unless(in_array($provider, ['google', 'facebook'], true), 404);

        if (! filled(config("services.{$provider}.client_id"))) {
            return redirect()->route('storefront.login')
                ->with('error', 'Ese proveedor no esta configurado en la tienda.');
        }

        return Socialite::driver($provider)->redirect();
    }

    public function callback(Request $request, string $provider): RedirectResponse
    {
        abort_unless(in_array($provider, ['google', 'facebook'], true), 404);

        $company = \App\Models\Company::query()->active()->orderBy('id')->firstOrFail();
        $socialUser = Socialite::driver($provider)->user();
        $email = $socialUser->getEmail();

        if (! filled($email)) {
            return redirect()->route('storefront.login')
                ->with('error', 'No pudimos obtener un correo valido desde el proveedor social.');
        }

        $account = CustomerAccount::query()
            ->where(function ($query) use ($provider, $socialUser, $company, $email) {
                $query->where(function ($providerQuery) use ($provider, $socialUser) {
                    $providerQuery->where('provider', $provider)
                        ->where('provider_id', $socialUser->getId());
                })->orWhere(function ($emailQuery) use ($company, $email) {
                    $emailQuery->where('company_id', $company->id)
                        ->where('email', $email);
                });
            })
            ->first();

        if (! $account) {
            $customer = Customer::query()
                ->where('company_id', $company->id)
                ->where('email', $email)
                ->first();

            if (! $customer) {
                $names = $this->splitName($socialUser->getName());
                $customer = Customer::query()->create([
                    'company_id' => $company->id,
                    'first_name' => $names['first_name'],
                    'last_name' => $names['last_name'],
                    'document_type' => Customer::DOCUMENT_TYPE_DNI,
                    'document_number' => 'SOC-' . Str::upper(Str::random(10)),
                    'email' => $email,
                    'is_active' => true,
                ]);
            }

            $account = CustomerAccount::query()->create([
                'company_id' => $company->id,
                'customer_id' => $customer->id,
                'email' => $email,
                'password' => Hash::make(Str::password(32)),
                'provider' => $provider,
                'provider_id' => (string) $socialUser->getId(),
                'avatar' => $socialUser->getAvatar(),
                'email_verified_at' => now(),
                'is_active' => true,
            ]);
        } else {
            $account->update([
                'provider' => $provider,
                'provider_id' => (string) $socialUser->getId(),
                'avatar' => $socialUser->getAvatar(),
                'email_verified_at' => $account->email_verified_at ?? now(),
                'last_login_at' => now(),
            ]);
        }

        Auth::guard('customer')->login($account, true);
        $request->session()->regenerate();
        $this->cartService->getOrCreateStorefrontCart($company, $request->session()->getId(), null, $account->customer);

        return redirect()->route('storefront.account.dashboard')
            ->with('success', 'Tu cuenta fue vinculada correctamente.');
    }

    private function splitName(?string $fullName): array
    {
        $parts = preg_split('/\s+/', trim((string) $fullName)) ?: [];
        $firstName = array_shift($parts) ?: 'Cliente';
        $lastName = implode(' ', $parts) ?: '-';

        return [
            'first_name' => $firstName,
            'last_name' => $lastName,
        ];
    }
}
