<?php

namespace Tests\Feature\Storefront;

use App\Models\Branch;
use App\Models\Category;
use App\Models\Company;
use App\Models\Customer;
use App\Models\CustomerAccount;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Contracts\Provider;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

class CustomerAccountAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_register_and_access_storefront_portal(): void
    {
        $company = Company::query()->create([
            'name' => 'Nova Shop',
            'legal_name' => 'Nova Shop SAC',
            'currency' => 'PEN',
            'timezone' => 'America/Lima',
            'is_active' => true,
        ]);

        $this->post('/tienda/registro', [
            'first_name' => 'Ana',
            'last_name' => 'Perez',
            'email' => 'ana@example.com',
            'phone' => '999999999',
            'document_type' => 'dni',
            'document_number' => '12345678',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ])->assertRedirect('/tienda/mi-cuenta');

        $this->assertAuthenticated('customer');
        $this->assertDatabaseHas('customer_accounts', [
            'company_id' => $company->id,
            'email' => 'ana@example.com',
        ]);
        $this->assertDatabaseHas('customers', [
            'company_id' => $company->id,
            'email' => 'ana@example.com',
        ]);

        $this->get('/tienda/mi-cuenta')->assertOk();
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_socialite_callback_creates_account_and_links_existing_customer(): void
    {
        $company = Company::query()->create([
            'name' => 'Nova Shop',
            'legal_name' => 'Nova Shop SAC',
            'currency' => 'PEN',
            'timezone' => 'America/Lima',
            'is_active' => true,
        ]);

        $customer = Customer::query()->create([
            'company_id' => $company->id,
            'first_name' => 'Ana',
            'last_name' => 'Perez',
            'document_type' => Customer::DOCUMENT_TYPE_DNI,
            'document_number' => '12345678',
            'email' => 'ana@example.com',
            'is_active' => true,
        ]);

        config()->set('services.google.client_id', 'test-client-id');

        $provider = Mockery::mock(Provider::class);
        $socialUser = (new SocialiteUser())->map([
            'id' => 'google-123',
            'name' => 'Ana Perez',
            'email' => 'ana@example.com',
            'avatar' => 'https://example.com/avatar.jpg',
        ]);

        $provider->shouldReceive('user')->once()->andReturn($socialUser);
        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

        $this->get('/tienda/auth/google/callback')
            ->assertRedirect('/tienda/mi-cuenta');

        $this->assertAuthenticated('customer');
        $this->assertDatabaseHas('customer_accounts', [
            'company_id' => $company->id,
            'customer_id' => $customer->id,
            'email' => 'ana@example.com',
            'provider' => 'google',
            'provider_id' => 'google-123',
        ]);
    }

    public function test_authenticated_customer_checkout_reuses_linked_customer(): void
    {
        $company = Company::query()->create([
            'name' => 'Nova Shop',
            'legal_name' => 'Nova Shop SAC',
            'currency' => 'PEN',
            'timezone' => 'America/Lima',
            'is_active' => true,
        ]);

        $branch = Branch::query()->create([
            'company_id' => $company->id,
            'name' => 'Principal',
            'code' => 'LIM-01',
            'is_main' => true,
            'is_active' => true,
        ]);

        $category = Category::query()->create([
            'company_id' => $company->id,
            'name' => 'Audio',
            'slug' => 'audio',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'company_id' => $company->id,
            'category_id' => $category->id,
            'name' => 'Auriculares Pulse',
            'slug' => 'auriculares-pulse',
            'sku' => 'AUR-001',
            'price' => 199.90,
            'is_active' => true,
            'featured' => true,
            'track_stock' => false,
            'allow_backorders' => true,
            'requires_shipping' => true,
            'status' => Product::STATUS_PUBLISHED,
        ]);

        $customer = Customer::query()->create([
            'company_id' => $company->id,
            'first_name' => 'Ana',
            'last_name' => 'Perez',
            'document_type' => Customer::DOCUMENT_TYPE_DNI,
            'document_number' => '12345678',
            'email' => 'ana@example.com',
            'phone' => '999999999',
            'is_active' => true,
        ]);

        $account = CustomerAccount::query()->create([
            'company_id' => $company->id,
            'customer_id' => $customer->id,
            'email' => 'ana@example.com',
            'password' => 'secret123',
            'is_active' => true,
        ]);

        $this->actingAs($account, 'customer');

        $cartResponse = $this->postJson('/tienda/api/cart/items', [
            'product_id' => $product->id,
            'quantity' => 1,
            'branch_id' => $branch->id,
        ])->assertCreated();

        $this->postJson('/tienda/api/checkout', [
            'cart_id' => $cartResponse->json('data.id'),
            'branch_id' => $branch->id,
            'first_name' => 'Ana',
            'last_name' => 'Perez',
            'email' => 'ana@example.com',
            'phone' => '999999999',
            'document_type' => 'dni',
            'document_number' => '12345678',
            'shipping_address' => 'Av. Peru 123, Lima',
            'receipt_type' => 'boleta',
            'payment_method' => 'mercadopago',
            'create_payment_intent' => false,
        ])->assertCreated();

        $this->assertDatabaseHas('orders', [
            'customer_id' => $customer->id,
        ]);
    }

    public function test_customer_can_only_view_own_orders_in_portal(): void
    {
        $company = Company::query()->create([
            'name' => 'Nova Shop',
            'legal_name' => 'Nova Shop SAC',
            'currency' => 'PEN',
            'timezone' => 'America/Lima',
            'is_active' => true,
        ]);

        $branch = Branch::query()->create([
            'company_id' => $company->id,
            'name' => 'Principal',
            'code' => 'LIM-01',
            'is_main' => true,
            'is_active' => true,
        ]);

        $customerA = Customer::query()->create([
            'company_id' => $company->id,
            'first_name' => 'Ana',
            'last_name' => 'Perez',
            'document_type' => Customer::DOCUMENT_TYPE_DNI,
            'document_number' => '12345678',
            'email' => 'ana@example.com',
            'is_active' => true,
        ]);

        $customerB = Customer::query()->create([
            'company_id' => $company->id,
            'first_name' => 'Luis',
            'last_name' => 'Diaz',
            'document_type' => Customer::DOCUMENT_TYPE_DNI,
            'document_number' => '87654321',
            'email' => 'luis@example.com',
            'is_active' => true,
        ]);

        $accountA = CustomerAccount::query()->create([
            'company_id' => $company->id,
            'customer_id' => $customerA->id,
            'email' => 'ana@example.com',
            'password' => 'secret123',
            'is_active' => true,
        ]);

        $orderA = Order::query()->create([
            'company_id' => $company->id,
            'customer_id' => $customerA->id,
            'branch_id' => $branch->id,
            'order_number' => 'ORD-2026-00001',
            'status' => Order::STATUS_PENDING_PAYMENT,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'fulfillment_status' => Order::FULFILLMENT_STATUS_PENDING,
            'currency' => 'PEN',
            'total' => 100,
            'ordered_at' => now(),
        ]);

        $orderB = Order::query()->create([
            'company_id' => $company->id,
            'customer_id' => $customerB->id,
            'branch_id' => $branch->id,
            'order_number' => 'ORD-2026-00002',
            'status' => Order::STATUS_PENDING_PAYMENT,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'fulfillment_status' => Order::FULFILLMENT_STATUS_PENDING,
            'currency' => 'PEN',
            'total' => 200,
            'ordered_at' => now(),
        ]);

        $this->actingAs($accountA, 'customer');

        $this->get("/tienda/mi-cuenta/pedidos/{$orderA->id}")->assertOk();
        $this->get("/tienda/mi-cuenta/pedidos/{$orderB->id}")->assertNotFound();
    }
}
