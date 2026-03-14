<?php

use App\Enums\ReceiptType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->string('business_name')->nullable()->after('last_name');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->string('sunat_unit_code', 10)->default('NIU')->after('brand');
            $table->string('sunat_product_code', 50)->nullable()->after('sunat_unit_code');
            $table->string('affectation_igv_code', 4)->default('10')->after('tax_rate');
        });

        Schema::table('branches', function (Blueprint $table) {
            $table->string('sunat_establishment_code', 10)->nullable()->after('code');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->string('receipt_type', 30)->default(ReceiptType::SALES_NOTE_ONLY)->after('payment_method');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('receipt_type');
        });

        Schema::table('branches', function (Blueprint $table) {
            $table->dropColumn('sunat_establishment_code');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['sunat_unit_code', 'sunat_product_code', 'affectation_igv_code']);
        });

        Schema::table('customers', function (Blueprint $table) {
            $table->dropColumn('business_name');
        });
    }
};
