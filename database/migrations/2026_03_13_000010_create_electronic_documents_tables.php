<?php

use App\Enums\ElectronicDocumentStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('company_einvoice_configs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('environment', 20)->default('beta');
            $table->string('sol_user', 50)->nullable();
            $table->text('sol_password')->nullable();
            $table->string('certificate_path')->nullable();
            $table->text('certificate_password')->nullable();
            $table->string('client_id')->nullable();
            $table->text('client_secret')->nullable();
            $table->string('trade_name')->nullable();
            $table->string('fiscal_ubigeo', 10)->nullable();
            $table->string('fiscal_department')->nullable();
            $table->string('fiscal_province')->nullable();
            $table->string('fiscal_district')->nullable();
            $table->string('fiscal_address_line')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique('company_id');
        });

        Schema::create('sunat_series', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained()->cascadeOnDelete();
            $table->string('document_type', 2);
            $table->string('series', 20);
            $table->unsignedBigInteger('next_correlative')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['branch_id', 'document_type', 'series']);
        });

        Schema::create('electronic_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sales_note_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('related_document_id')->nullable()->constrained('electronic_documents')->nullOnDelete();
            $table->string('document_type', 2);
            $table->string('series', 20);
            $table->unsignedBigInteger('correlative');
            $table->string('full_number', 40);
            $table->string('currency', 3)->default('PEN');
            $table->dateTime('issue_date');
            $table->string('operation_type', 10)->default('0101');
            $table->string('status', 30)->default(ElectronicDocumentStatus::QUEUED);
            $table->string('sunat_status', 30)->nullable();
            $table->string('sunat_ticket')->nullable();
            $table->string('sunat_code', 20)->nullable();
            $table->text('sunat_description')->nullable();
            $table->string('hash')->nullable();
            $table->text('qr_payload')->nullable();
            $table->string('customer_name')->nullable();
            $table->string('customer_document_type', 20)->nullable();
            $table->string('customer_document_number', 50)->nullable();
            $table->string('xml_signed_path')->nullable();
            $table->string('cdr_zip_path')->nullable();
            $table->string('pdf_path')->nullable();
            $table->longText('xml_signed_content')->nullable();
            $table->json('request_payload')->nullable();
            $table->json('sunat_response_payload')->nullable();
            $table->decimal('total_taxed', 14, 2)->default(0);
            $table->decimal('total_exonerated', 14, 2)->default(0);
            $table->decimal('total_unaffected', 14, 2)->default(0);
            $table->decimal('total_igv', 14, 2)->default(0);
            $table->decimal('total_discount', 14, 2)->default(0);
            $table->decimal('subtotal', 14, 2)->default(0);
            $table->decimal('total', 14, 2)->default(0);
            $table->text('error_message')->nullable();
            $table->dateTime('sent_at')->nullable();
            $table->dateTime('accepted_at')->nullable();
            $table->dateTime('rejected_at')->nullable();
            $table->dateTime('voided_at')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'document_type', 'full_number']);
            $table->index(['company_id', 'status']);
            $table->index(['company_id', 'sunat_status']);
        });

        Schema::create('electronic_document_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('electronic_document_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_item_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->string('sku', 100)->nullable();
            $table->string('description');
            $table->string('sunat_product_code', 50)->nullable();
            $table->string('unit_code', 10)->default('NIU');
            $table->unsignedInteger('quantity');
            $table->decimal('unit_value', 14, 2);
            $table->decimal('unit_price', 14, 2);
            $table->decimal('discount', 14, 2)->default(0);
            $table->decimal('tax_base', 14, 2)->default(0);
            $table->decimal('igv_percent', 8, 2)->default(0);
            $table->decimal('igv_amount', 14, 2)->default(0);
            $table->string('affectation_igv_code', 4)->default('10');
            $table->decimal('line_subtotal', 14, 2);
            $table->decimal('line_total', 14, 2);
            $table->timestamps();
        });

        Schema::create('electronic_document_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('electronic_document_id')->constrained()->cascadeOnDelete();
            $table->string('event', 100);
            $table->json('payload')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('electronic_document_events');
        Schema::dropIfExists('electronic_document_items');
        Schema::dropIfExists('electronic_documents');
        Schema::dropIfExists('sunat_series');
        Schema::dropIfExists('company_einvoice_configs');
    }
};
