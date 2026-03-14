<?php

use App\Enums\SalesNoteStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sales_note_series', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained()->cascadeOnDelete();
            $table->string('series', 20);
            $table->unsignedBigInteger('next_correlative')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['branch_id', 'series']);
        });

        Schema::create('sales_notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $table->string('series', 20);
            $table->unsignedBigInteger('correlative');
            $table->string('full_number', 40);
            $table->string('status', 30)->default(SalesNoteStatus::ISSUED);
            $table->dateTime('issue_date');
            $table->string('currency', 3)->default('PEN');
            $table->string('customer_name')->nullable();
            $table->string('customer_document_type', 20)->nullable();
            $table->string('customer_document_number', 50)->nullable();
            $table->text('shipping_address_text')->nullable();
            $table->text('billing_address_text')->nullable();
            $table->decimal('subtotal', 14, 2)->default(0);
            $table->decimal('tax_total', 14, 2)->default(0);
            $table->decimal('discount_total', 14, 2)->default(0);
            $table->decimal('total', 14, 2)->default(0);
            $table->text('notes')->nullable();
            $table->string('pdf_path')->nullable();
            $table->dateTime('printed_at')->nullable();
            $table->dateTime('cancelled_at')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'full_number']);
            $table->unique('order_id');
            $table->index(['company_id', 'status']);
        });

        Schema::create('sales_note_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sales_note_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_item_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->string('sku', 100)->nullable();
            $table->string('description');
            $table->unsignedInteger('quantity');
            $table->decimal('unit_price', 14, 2);
            $table->decimal('discount', 14, 2)->default(0);
            $table->decimal('tax', 14, 2)->default(0);
            $table->decimal('subtotal', 14, 2);
            $table->decimal('total', 14, 2);
            $table->timestamps();
        });

        Schema::create('sales_note_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sales_note_id')->constrained()->cascadeOnDelete();
            $table->string('event', 100);
            $table->json('payload')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sales_note_events');
        Schema::dropIfExists('sales_note_items');
        Schema::dropIfExists('sales_notes');
        Schema::dropIfExists('sales_note_series');
    }
};
