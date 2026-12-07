<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gallery_albums', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_unit_id')->constrained('school_units')->cascadeOnDelete();
            $table->foreignId('education_level_id')->nullable()->constrained('education_levels')->nullOnDelete();
            $table->string('title', 180);
            $table->string('slug', 200);
            $table->text('description')->nullable();
            $table->foreignId('cover_media_id')->nullable()->constrained('media_assets')->nullOnDelete();
            $table->date('event_date')->nullable();
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();

            $table->unique(['school_unit_id', 'slug']);
        });

        Schema::create('gallery_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('album_id')->constrained('gallery_albums')->cascadeOnDelete();
            $table->foreignId('media_asset_id')->constrained('media_assets')->cascadeOnDelete();
            $table->string('caption', 255)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('ppdb_brochures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_unit_id')->constrained('school_units')->cascadeOnDelete();
            $table->foreignId('education_level_id')->constrained('education_levels')->cascadeOnDelete();
            $table->string('academic_year', 20);
            $table->string('title', 180);
            $table->foreignId('brochure_media_id')->nullable()->constrained('media_assets')->nullOnDelete();
            $table->string('external_url', 500)->nullable();
            $table->string('registration_url', 500)->nullable();
            $table->unsignedBigInteger('downloads_count')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();

            $table->index(['school_unit_id', 'is_active', 'academic_year'], 'ppdb_unit_active_year_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ppdb_brochures');
        Schema::dropIfExists('gallery_items');
        Schema::dropIfExists('gallery_albums');
    }
};
