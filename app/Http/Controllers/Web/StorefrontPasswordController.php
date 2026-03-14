<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Web\Concerns\BuildsStorefrontProps;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontPasswordController extends Controller
{
    use BuildsStorefrontProps;

    public function forgotPasswordPage(): Response
    {
        $company = $this->resolveStorefrontCompany();

        return Inertia::render('storefront/auth/forgot-password', $this->baseStorefrontProps($company));
    }

    public function sendResetLink(Request $request): RedirectResponse
    {
        $payload = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $status = Password::broker('customer_accounts')->sendResetLink([
            'email' => $payload['email'],
        ]);

        if ($status !== Password::RESET_LINK_SENT) {
            throw ValidationException::withMessages([
                'email' => [__($status)],
            ]);
        }

        return back()->with('success', 'Te enviamos un enlace para restablecer tu contrasena.');
    }

    public function resetPasswordPage(Request $request, string $token): Response
    {
        $company = $this->resolveStorefrontCompany();

        return Inertia::render('storefront/auth/reset-password', array_merge(
            $this->baseStorefrontProps($company),
            [
                'token' => $token,
                'email' => (string) $request->query('email', ''),
            ]
        ));
    }

    public function resetPassword(Request $request): RedirectResponse
    {
        $payload = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $status = Password::broker('customer_accounts')->reset(
            $payload,
            function ($account, $password) {
                $account->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($account));
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => [__($status)],
            ]);
        }

        return redirect()->route('storefront.login')
            ->with('success', 'Tu contrasena fue actualizada. Ya puedes iniciar sesion.');
    }
}
