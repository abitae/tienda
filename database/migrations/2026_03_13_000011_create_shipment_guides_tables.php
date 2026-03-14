<?php

use App\Enums\ShipmentGuideStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shipment_guides', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $table->string('series', 20);
            $table->unsignedBigInteger('correlative');
            $table->string('full_number', 40);
            $table->string('status', 30)->default(ShipmentGuideStatus::QUEUED);
            $table->string('sunat_status', 30)->nullable();
            $table->string('sunat_ticket')->nullable();
            $table->string('sunat_code', 20)->nullable();
            $table->text('sunat_description')->nullable();
            $table->dateTime('issue_date');
            $table->dateTime('transfer_date');
            $table->string('transfer_reason_code', 4)->default('01');
            $table->string('transfer_reason_description')->default('VENTA');
            $table->string('transport_mode', 4)->default('01');
            $table->decimal('gross_weight', 12, 2)->default(0);
            $table->string('weight_unit', 10)->default('KGM');
            $table->unsignedInteger('package_count')->nullable();
            $table->string('recipient_name');
            $table->string('recipient_document_type', 20)->nullable();
            $table->string('recipient_document_number', 50)->nullable();
            $table->string('departure_ubigeo', 10)->default('150101');
            $table->string('departure_address');
            $table->string('arrival_ubigeo', 10)->default('150101');
            $table->string('arrival_address');
            $table->string('transportist_document_type', 20)->nullable();
            $table->string('transportist_document_number', 50)->nullable();
            $table->string('transportist_name')->nullable();
            $table->string('transportist_mtc')->nullable();
            $table->string('vehicle_plate')->nullable();
            $table->string('driver_document_type', 20)->nullable();
            $table->string('driver_document_number', 50)->nullable();
            $table->string('xml_signed_path')->nullable();
            $table->string('cdr_zip_path')->nullable();
            $table->string('pdf_path')->nullable();
            $table->longText('xml_signed_content')->nullable();
            $table->json('sunat_response_payload')->nullable();
            $table->text('error_message')->nullable();
            $table->dateTime('accepted_at')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'full_number']);
        });

        Schema::create('shipment_guide_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shipment_guide_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_item_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->string('sku', 100)->nullable();
            $table->string('description');
            $table->string('sunat_product_code', 50)->nullable();
            $table->string('unit_code', 10)->default('NIU');
            $table->unsignedInteger('quantity');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shipment_guide_items');
        Schema::dropIfExists('shipment_guides');
    }
};
