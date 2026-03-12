<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->foreignId('payment_intent_id')->nullable()->after('order_id')->constrained('payment_intents')->nullOnDelete();
            $table->foreignId('payment_gateway_id')->nullable()->after('payment_intent_id')->constrained('payment_gateways')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign(['payment_intent_id']);
            $table->dropForeign(['payment_gateway_id']);
        });
    }
};
