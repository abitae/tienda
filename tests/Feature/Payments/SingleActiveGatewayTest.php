<?php

namespace Tests\Feature\Payments;

use App\Enums\PaymentGatewayEnvironment;
use App\Models\Company;
use App\Models\CompanyPaymentGateway;
use App\Models\PaymentGateway;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SingleActiveGatewayTest extends TestCase
{
    use RefreshDatabase;

    public function test_enabling_a_company_gateway_disables_the_previous_one(): void
    {
        $company = Company::query()->create([
            'name' => 'Nova Shop',
            'legal_name' => 'Nova Shop SAC',
            'is_active' => true,
        ]);

        $superAdmin = User::query()->create([
            'name' => 'Super',
            'last_name' => 'Admin',
            'email' => 'superadmin@nova.test',
            'password' => 'secret',
            'is_active' => true,
        ]);

        $mercadoPago = PaymentGateway::query()->create([
            'code' => 'mercadopago',
            'name' => 'Mercado Pago',
            'is_active' => true,
        ]);

        $culqi = PaymentGateway::query()->create([
            'code' => 'culqi',
            'name' => 'Culqi',
            'is_active' => true,
        ]);

        $first = CompanyPaymentGateway::query()->create([
            'company_id' => $company->id,
            'payment_gateway_id' => $mercadoPago->id,
            'environment' => PaymentGatewayEnvironment::SANDBOX,
            'is_enabled' => true,
            'is_default' => true,
        ]);

        $second = CompanyPaymentGateway::query()->create([
            'company_id' => $company->id,
            'payment_gateway_id' => $culqi->id,
            'environment' => PaymentGatewayEnvironment::SANDBOX,
            'is_enabled' => false,
            'is_default' => false,
        ]);

        $this->actingAs($superAdmin, 'sanctum')
            ->postJson("/api/v1/company-payment-gateways/{$second->id}/toggle-enabled")
            ->assertOk()
            ->assertJsonPath('data.is_enabled', true);

        $this->assertDatabaseHas('company_payment_gateways', [
            'id' => $second->id,
            'is_enabled' => true,
            'is_default' => true,
        ]);

        $this->assertDatabaseHas('company_payment_gateways', [
            'id' => $first->id,
            'is_enabled' => false,
            'is_default' => false,
        ]);
    }

    public function test_creating_a_new_enabled_gateway_disables_the_previous_one(): void
    {
        $company = Company::query()->create([
            'name' => 'Nova Shop',
            'legal_name' => 'Nova Shop SAC',
            'is_active' => true,
        ]);

        $superAdmin = User::query()->create([
            'name' => 'Super',
            'last_name' => 'Admin',
            'email' => 'superadmin-create@nova.test',
            'password' => 'secret',
            'is_active' => true,
        ]);

        $mercadoPago = PaymentGateway::query()->create([
            'code' => 'mercadopago',
            'name' => 'Mercado Pago',
            'is_active' => true,
        ]);

        $culqi = PaymentGateway::query()->create([
            'code' => 'culqi',
            'name' => 'Culqi',
            'is_active' => true,
        ]);

        $first = CompanyPaymentGateway::query()->create([
            'company_id' => $company->id,
            'payment_gateway_id' => $mercadoPago->id,
            'environment' => PaymentGatewayEnvironment::SANDBOX,
            'is_enabled' => true,
            'is_default' => true,
            'access_token' => 'mp_test_token',
        ]);

        $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/v1/company-payment-gateways', [
                'company_id' => $company->id,
                'payment_gateway_id' => $culqi->id,
                'environment' => PaymentGatewayEnvironment::SANDBOX,
                'public_key' => 'pk_test_culqi',
                'secret_key' => 'sk_test_culqi',
                'extra_config' => [
                    'integration_mode' => 'checkout',
                    'currency' => 'PEN',
                    'payment_methods' => ['cards', 'yape'],
                    'commerce_name' => 'Nova Shop',
                    'rsa_id' => 'rsa_test_123',
                    'rsa_public_key' => '-----BEGIN PUBLIC KEY-----test',
                ],
                'is_enabled' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('data.is_enabled', true)
            ->assertJsonPath('data.is_default', true);

        $this->assertDatabaseHas('company_payment_gateways', [
            'id' => $first->id,
            'is_enabled' => false,
            'is_default' => false,
        ]);

        $this->assertSame(
            1,
            CompanyPaymentGateway::query()
                ->where('company_id', $company->id)
                ->where('is_enabled', true)
                ->count()
        );
    }
}
