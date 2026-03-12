<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_intents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('payment_gateway_id')->constrained()->cascadeOnDelete();
            $table->foreignId('company_payment_gateway_id')->constrained('company_payment_gateways')->cascadeOnDelete();
            $table->foreignId('branch_payment_gateway_id')->nullable()->constrained('branch_payment_gateways')->nullOnDelete();
            $table->string('provider_reference')->nullable();
            $table->string('provider_payment_id')->nullable();
            $table->string('provider_checkout_id')->nullable();
            $table->string('payment_method', 50)->nullable();
            $table->string('currency', 3);
            $table->decimal('amount', 14, 2);
            $table->string('status', 30);
            $table->json('request_payload')->nullable();
            $table->json('response_payload')->nullable();
            $table->string('idempotency_key')->nullable();
            $table->dateTime('expires_at')->nullable();
            $table->dateTime('paid_at')->nullable();
            $table->dateTime('failed_at')->nullable();
            $table->dateTime('cancelled_at')->nullable();
            $table->timestamps();
        });

        Schema::table('payment_intents', function (Blueprint $table) {
            $table->index('order_id');
            $table->index('payment_gateway_id');
            $table->index('status');
            $table->index('provider_reference');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_intents');
    }
};
