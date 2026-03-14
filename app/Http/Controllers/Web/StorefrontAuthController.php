<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Web\Concerns\BuildsStorefrontProps;
use App\Models\Customer;
use App\Models\CustomerAccount;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontAuthController extends Controller
{
    use BuildsStorefrontProps;

    public function __construct(
        private CartService $cartService
    ) {}

    public function loginPage(): Response
    {
        $company = $this->resolveStorefrontCompany();

        return Inertia::render('storefront/auth/login', array_merge(
            $this->baseStorefrontProps($company),
            [
                'socialProviders' => $this->socialProviders(),
            ]
        ));
    }

    public function registerPage(): Response
    {
        $company = $this->resolveStorefrontCompany();

        return Inertia::render('storefront/auth/register', array_merge(
            $this->baseStorefrontProps($company),
            [
                'socialProviders' => $this->socialProviders(),
            ]
        ));
    }

    public function login(Request $request): RedirectResponse
    {
        $company = $this->resolveStorefrontCompany();

        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $attempted = Auth::guard('customer')->attempt([
            'company_id' => $company?->id,
            'email' => $credentials['email'],
            'password' => $credentials['password'],
            'is_active' => true,
        ], $request->boolean('remember'));

        if (! $attempted) {
            throw ValidationException::withMessages([
                'email' => ['No pudimos iniciar sesion con esas credenciales.'],
            ]);
        }

        $request->session()->regenerate();

        /** @var CustomerAccount $account */
        $account = Auth::guard('customer')->user();
        $account->forceFill(['last_login_at' => now()])->save();
        $this->cartService->getOrCreateStorefrontCart($company, $request->session()->getId(), null, $account->customer);

        return redirect()->intended(route('storefront.account.dashboard'))
            ->with('success', 'Bienvenido de vuelta a tu cuenta.');
    }

    public function register(Request $request): RedirectResponse
    {
        $company = $this->resolveStorefrontCompany();

        $payload = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['nullable', 'string', 'max:100'],
            'business_name' => ['nullable', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', Rule::unique('customer_accounts', 'email')->where(fn ($query) => $query->where('company_id', $company?->id))],
            'phone' => ['nullable', 'string', 'max:30'],
            'document_type' => ['nullable', 'string', 'max:20'],
            'document_number' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $customer = Customer::query()
            ->where('company_id', $company?->id)
            ->where('email', $payload['email'])
            ->first()
            ?? new Customer([
                'company_id' => $company?->id,
            ]);

        $customer->fill([
            'first_name' => $payload['first_name'],
            'last_name' => $payload['last_name'] ?: '-',
            'business_name' => $payload['business_name'] ?? null,
            'document_type' => $payload['document_type'] ?? Customer::DOCUMENT_TYPE_DNI,
            'document_number' => $payload['document_number'] ?: ('CUST-' . strtoupper(\Illuminate\Support\Str::random(10))),
            'email' => $payload['email'],
            'phone' => $payload['phone'] ?? null,
            'is_active' => true,
        ]);
        $customer->save();

        $account = CustomerAccount::query()->create([
            'company_id' => $company?->id,
            'customer_id' => $customer->id,
            'email' => $payload['email'],
            'password' => $payload['password'],
            'is_active' => true,
            'email_verified_at' => null,
        ]);

        Auth::guard('customer')->login($account);
        $request->session()->regenerate();
        $this->cartService->getOrCreateStorefrontCart($company, $request->session()->getId(), null, $customer);

        return redirect()->route('storefront.account.dashboard')
            ->with('success', 'Tu cuenta de cliente fue creada correctamente.');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::guard('customer')->logout();
        $request->session()->regenerateToken();

        return redirect()->route('storefront.home')
            ->with('success', 'Tu sesion fue cerrada.');
    }

    private function socialProviders(): array
    {
        return collect(['google', 'facebook'])
            ->filter(fn (string $provider) => filled(config("services.{$provider}.client_id")))
            ->values()
            ->all();
    }
}
