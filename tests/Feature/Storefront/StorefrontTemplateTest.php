<?php

namespace Tests\Feature\Storefront;

use App\Models\Company;
use App\Models\StorefrontSetting;
use App\Models\User;
use App\Services\StorefrontSettingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StorefrontTemplateTest extends TestCase
{
    use RefreshDatabase;

    public function test_invalid_template_key_falls_back_to_megastore_and_home_receives_the_saved_key(): void
    {
        $company = Company::query()->create([
            'name' => 'Nova Shop',
            'legal_name' => 'Nova Shop SAC',
            'currency' => 'PEN',
            'timezone' => 'America/Lima',
            'is_active' => true,
        ]);

        $user = User::query()->create([
            'name' => 'Admin',
            'email' => 'admin@nova.test',
            'password' => 'secret',
            'company_id' => $company->id,
            'is_active' => true,
        ]);

        $service = app(StorefrontSettingService::class);
        $invalid = $service->upsert(['template_key' => 'no-existe'], $user);

        $this->assertSame('megastore', $invalid->template_key);

        $service->upsert(['template_key' => 'atelier'], $user);

        $this->assertSame('atelier', StorefrontSetting::query()->where('company_id', $company->id)->value('template_key'));

        $this->get('/tienda')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('settings.template_key', 'atelier'));
    }

    public function test_catalog_includes_ten_professional_templates(): void
    {
        $keys = \App\Support\StorefrontTemplateCatalog::keys();

        $this->assertCount(10, $keys);
        $this->assertContains('nordic', $keys);
        $this->assertContains('noir', $keys);
        $this->assertContains('pulse', $keys);
        $this->assertContains('heritage', $keys);
    }
}
