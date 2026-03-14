<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payment_intents', function (Blueprint $table) {
            $table->string('provider_event')->nullable()->after('status');
            $table->string('provider_status')->nullable()->after('provider_event');
            $table->string('decline_code')->nullable()->after('provider_status');
            $table->text('merchant_message')->nullable()->after('decline_code');
            $table->text('user_message')->nullable()->after('merchant_message');
            $table->dateTime('last_webhook_at')->nullable()->after('cancelled_at');
        });
    }

    public function down(): void
    {
        Schema::table('payment_intents', function (Blueprint $table) {
            $table->dropColumn([
                'provider_event',
                'provider_status',
                'decline_code',
                'merchant_message',
                'user_message',
                'last_webhook_at',
            ]);
        });
    }
};
