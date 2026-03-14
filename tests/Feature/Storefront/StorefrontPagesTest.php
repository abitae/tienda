<?php

namespace Tests\Feature\Storefront;

use App\Models\Category;
use App\Models\Brand;
use App\Models\Company;
use App\Models\SalesNote;
use App\Models\User;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Branch;
use App\Models\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StorefrontPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_storefront_pages_render_with_active_catalog(): void
    {
        $company = Company::query()->create([
            'name' => 'Nova Shop',
            'legal_name' => 'Nova Shop SAC',
            'currency' => 'PEN',
            'timezone' => 'America/Lima',
            'is_active' => true,
        ]);

        $category = Category::query()->create([
            'company_id' => $company->id,
            'name' => 'Audio',
            'slug' => 'audio',
            'is_active' => true,
        ]);

        $brand = Brand::query()->create([
            'company_id' => $company->id,
            'name' => 'Pulse',
            'slug' => 'pulse',
            'is_active' => true,
            'is_featured' => true,
        ]);

        $product = Product::query()->create([
            'company_id' => $company->id,
            'category_id' => $category->id,
            'brand_id' => $brand->id,
            'name' => 'Auriculares Pulse',
            'slug' => 'auriculares-pulse',
            'sku' => 'AUR-001',
            'brand' => 'Pulse',
            'price' => 199.90,
            'sale_price' => 169.90,
            'is_active' => true,
            'featured' => true,
            'track_stock' => false,
            'allow_backorders' => true,
            'requires_shipping' => true,
            'status' => Product::STATUS_PUBLISHED,
        ]);

        ProductImage::query()->create([
            'product_id' => $product->id,
            'image_path' => 'products/placeholder.jpg',
            'alt_text' => 'Auriculares Pulse',
            'sort_order' => 0,
            'is_main' => true,
        ]);

        $this->get('/tienda')->assertOk();
        $this->get('/tienda/catalogo')->assertOk();
        $this->get('/tienda/marcas')->assertOk();
        $this->get('/tienda/marcas/pulse')->assertOk();
        $this->get('/tienda/productos/auriculares-pulse')->assertOk();
        $this->get('/tienda/carrito')->assertOk();
        $this->get('/tienda/checkout')->assertOk();
    }

    public function test_storefront_cart_and_checkout_create_a_real_order(): void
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
            'sale_price' => 169.90,
            'is_active' => true,
            'featured' => true,
            'track_stock' => false,
            'allow_backorders' => true,
            'requires_shipping' => true,
            'status' => Product::STATUS_PUBLISHED,
        ]);

        $cartResponse = $this->postJson('/tienda/api/cart/items', [
            'product_id' => $product->id,
            'quantity' => 2,
            'branch_id' => $branch->id,
        ])->assertCreated();

        $response = $this->postJson('/tienda/api/checkout', [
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
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.order_number', Order::query()->first()?->order_number);

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('sales_notes', 0);
        $this->assertDatabaseHas('orders', [
            'status' => Order::STATUS_PENDING_PAYMENT,
            'receipt_type' => 'boleta',
        ]);
    }

    public function test_storefront_order_appears_in_backend_orders_listing(): void
    {
        $company = Company::query()->create([
            'name' => 'Nova Shop',
            'legal_name' => 'Nova Shop SAC',
            'currency' => 'PEN',
            'timezone' => 'America/Lima',
            'is_active' => true,
        ]);

        $admin = User::query()->create([
            'company_id' => $company->id,
            'name' => 'Admin',
            'last_name' => 'Store',
            'email' => 'admin@nova.test',
            'password' => 'secret',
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

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/orders')
            ->assertOk()
            ->assertJsonFragment([
                'order_number' => Order::query()->latest('id')->value('order_number'),
            ]);
    }
}
