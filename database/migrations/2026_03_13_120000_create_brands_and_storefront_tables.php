<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('brands', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug');
            $table->text('description')->nullable();
            $table->string('logo')->nullable();
            $table->string('cover_image')->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['company_id', 'slug']);
            $table->index(['company_id', 'is_active']);
        });

        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('brand_id')->nullable()->after('barcode')->constrained('brands')->nullOnDelete();
            $table->index(['company_id', 'brand_id']);
        });

        Schema::create('storefront_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('key');
            $table->string('name');
            $table->string('type')->default('content');
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['company_id', 'key']);
            $table->index(['company_id', 'type', 'is_active']);
        });

        Schema::create('storefront_banners', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('section_key');
            $table->string('title')->nullable();
            $table->string('subtitle')->nullable();
            $table->text('description')->nullable();
            $table->string('image')->nullable();
            $table->string('mobile_image')->nullable();
            $table->string('cta_label')->nullable();
            $table->string('cta_url')->nullable();
            $table->string('badge')->nullable();
            $table->string('background_style')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['company_id', 'section_key', 'is_active']);
        });

        Schema::create('storefront_feature_groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('section_key');
            $table->string('group_type')->default('generic');
            $table->string('title')->nullable();
            $table->string('subtitle')->nullable();
            $table->string('icon')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['company_id', 'section_key', 'group_type', 'is_active'], 'storefront_feature_groups_lookup');
        });

        Schema::create('storefront_feature_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('storefront_feature_group_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('subtitle')->nullable();
            $table->string('description')->nullable();
            $table->string('icon')->nullable();
            $table->string('url')->nullable();
            $table->string('badge')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('storefront_category_floors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->foreignId('banner_id')->nullable()->constrained('storefront_banners')->nullOnDelete();
            $table->string('title_override')->nullable();
            $table->string('product_source')->default('featured');
            $table->unsignedTinyInteger('product_limit')->default(6);
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['company_id', 'is_active', 'sort_order']);
        });

        Schema::create('storefront_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('accent_color')->nullable();
            $table->string('accent_color_soft')->nullable();
            $table->string('topbar_message')->nullable();
            $table->json('topbar_links')->nullable();
            $table->json('store_policies')->nullable();
            $table->json('social_links')->nullable();
            $table->json('payment_badges')->nullable();
            $table->string('newsletter_title')->nullable();
            $table->string('newsletter_description')->nullable();
            $table->text('footer_legal')->nullable();
            $table->timestamps();

            $table->unique('company_id');
        });

        $now = now();

        $brandRows = DB::table('products')
            ->select('company_id', 'brand')
            ->whereNotNull('brand')
            ->where('brand', '<>', '')
            ->distinct()
            ->get();

        foreach ($brandRows as $row) {
            $slug = \Illuminate\Support\Str::slug($row->brand);
            $brandId = DB::table('brands')->insertGetId([
                'company_id' => $row->company_id,
                'name' => $row->brand,
                'slug' => $slug,
                'description' => null,
                'logo' => null,
                'cover_image' => null,
                'is_active' => true,
                'is_featured' => false,
                'sort_order' => 0,
                'seo_title' => null,
                'seo_description' => null,
                'created_at' => $now,
                'updated_at' => $now,
                'deleted_at' => null,
            ]);

            DB::table('products')
                ->where('company_id', $row->company_id)
                ->where('brand', $row->brand)
                ->update(['brand_id' => $brandId]);
        }

        $sectionRows = [
            ['key' => 'hero_main', 'name' => 'Hero principal', 'type' => 'hero', 'sort_order' => 10],
            ['key' => 'hero_secondary_left', 'name' => 'Hero secundario izquierda', 'type' => 'hero', 'sort_order' => 20],
            ['key' => 'hero_secondary_right', 'name' => 'Hero secundario derecha', 'type' => 'hero', 'sort_order' => 30],
            ['key' => 'hero_side_promo', 'name' => 'Promo lateral hero', 'type' => 'hero', 'sort_order' => 40],
            ['key' => 'benefits_strip', 'name' => 'Franja de beneficios', 'type' => 'features', 'sort_order' => 50],
            ['key' => 'promo_primary', 'name' => 'Banner promocional principal', 'type' => 'promo', 'sort_order' => 60],
            ['key' => 'promo_secondary', 'name' => 'Banner promocional secundario', 'type' => 'promo', 'sort_order' => 70],
            ['key' => 'footer_help', 'name' => 'Footer ayuda', 'type' => 'footer', 'sort_order' => 80],
            ['key' => 'footer_company', 'name' => 'Footer empresa', 'type' => 'footer', 'sort_order' => 90],
            ['key' => 'footer_policies', 'name' => 'Footer politicas', 'type' => 'footer', 'sort_order' => 100],
            ['key' => 'footer_categories', 'name' => 'Footer categorias', 'type' => 'footer', 'sort_order' => 110],
            ['key' => 'footer_brands', 'name' => 'Footer marcas', 'type' => 'footer', 'sort_order' => 120],
        ];

        DB::table('storefront_sections')->insert(array_map(
            fn (array $row) => [
                'company_id' => null,
                'key' => $row['key'],
                'name' => $row['name'],
                'type' => $row['type'],
                'description' => null,
                'is_active' => true,
                'sort_order' => $row['sort_order'],
                'created_at' => $now,
                'updated_at' => $now,
            ],
            $sectionRows
        ));
    }

    public function down(): void
    {
        Schema::dropIfExists('storefront_settings');
        Schema::dropIfExists('storefront_category_floors');
        Schema::dropIfExists('storefront_feature_items');
        Schema::dropIfExists('storefront_feature_groups');
        Schema::dropIfExists('storefront_banners');
        Schema::dropIfExists('storefront_sections');

        Schema::table('products', function (Blueprint $table) {
            $table->dropConstrainedForeignId('brand_id');
        });

        Schema::dropIfExists('brands');
    }
};
