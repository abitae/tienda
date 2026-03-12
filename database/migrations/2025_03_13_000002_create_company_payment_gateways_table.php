<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('company_payment_gateways', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('payment_gateway_id')->constrained()->cascadeOnDelete();
            $table->string('environment', 20);
            $table->string('public_key')->nullable();
            $table->text('secret_key')->nullable();
            $table->text('access_token')->nullable();
            $table->string('api_key')->nullable();
            $table->string('merchant_code')->nullable();
            $table->string('hash_key')->nullable();
            $table->string('webhook_secret')->nullable();
            $table->string('webhook_url')->nullable();
            $table->json('extra_config')->nullable();
            $table->boolean('is_enabled')->default(true);
            $table->boolean('is_default')->default(false);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::table('company_payment_gateways', function (Blueprint $table) {
            $table->index('company_id');
            $table->index('payment_gateway_id');
            $table->index('is_enabled');
            $table->index('is_default');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('company_payment_gateways');
    }
};
