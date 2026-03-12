<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('branch_payment_gateways', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('payment_gateway_id')->constrained()->cascadeOnDelete();
            $table->foreignId('company_payment_gateway_id')->constrained('company_payment_gateways')->cascadeOnDelete();
            $table->boolean('is_enabled')->default(true);
            $table->boolean('is_default')->default(false);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::table('branch_payment_gateways', function (Blueprint $table) {
            $table->index('company_id');
            $table->index('branch_id');
            $table->index('payment_gateway_id');
            $table->index('is_default');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('branch_payment_gateways');
    }
};
