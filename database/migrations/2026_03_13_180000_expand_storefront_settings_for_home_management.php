<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('storefront_settings', function (Blueprint $table) {
            $table->string('store_name')->nullable()->after('accent_color_soft');
            $table->string('store_tagline')->nullable()->after('store_name');
            $table->text('store_description')->nullable()->after('store_tagline');
            $table->string('hero_search_placeholder')->nullable()->after('topbar_message');
            $table->string('home_categories_title')->nullable()->after('hero_search_placeholder');
            $table->string('home_categories_subtitle')->nullable()->after('home_categories_title');
            $table->string('home_brands_title')->nullable()->after('home_categories_subtitle');
            $table->string('home_brands_subtitle')->nullable()->after('home_brands_title');
            $table->string('home_featured_title')->nullable()->after('home_brands_subtitle');
            $table->string('home_featured_subtitle')->nullable()->after('home_featured_title');
            $table->json('home_featured_cards')->nullable()->after('payment_badges');
        });
    }

    public function down(): void
    {
        Schema::table('storefront_settings', function (Blueprint $table) {
            $table->dropColumn([
                'store_name',
                'store_tagline',
                'store_description',
                'hero_search_placeholder',
                'home_categories_title',
                'home_categories_subtitle',
                'home_brands_title',
                'home_brands_subtitle',
                'home_featured_title',
                'home_featured_subtitle',
                'home_featured_cards',
            ]);
        });
    }
};
