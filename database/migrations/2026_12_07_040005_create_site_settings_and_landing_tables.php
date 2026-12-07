<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_unit_id')->nullable()->constrained('school_units')->cascadeOnDelete();
            $table->string('group', 50)->index();
            $table->string('key', 100);
            $table->longText('value')->nullable();
            $table->enum('type', ['text', 'html', 'json', 'url', 'image'])->default('text');
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['school_unit_id', 'key']);
        });

        Schema::create('hero_slides', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_unit_id')->constrained('school_units')->cascadeOnDelete();
            $table->string('badge_text', 80)->nullable();
            $table->string('title', 180);
            $table->string('highlight_text', 80)->nullable();
            $table->text('subtitle')->nullable();
            $table->unsignedBigInteger('image_media_id')->nullable()->index();
            $table->unsignedBigInteger('mobile_media_id')->nullable()->index();
            $table->string('image_url', 255)->nullable();
            $table->string('cta_label', 80)->nullable();
            $table->string('cta_url', 255)->nullable();
            $table->string('secondary_cta_label', 80)->nullable();
            $table->string('secondary_cta_url', 255)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['school_unit_id', 'is_active', 'sort_order']);
        });

        Schema::create('featured_videos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_unit_id')->nullable()->constrained('school_units')->cascadeOnDelete();
            $table->foreignId('education_level_id')->nullable()->constrained('education_levels')->nullOnDelete();
            $table->string('title', 180);
            $table->string('youtube_video_id', 32);
            $table->enum('placement', ['home_featured', 'channel_feed'])->default('home_featured');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['school_unit_id', 'placement', 'is_active']);
        });

        Schema::create('facilities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_unit_id')->constrained('school_units')->cascadeOnDelete();
            $table->string('name', 150);
            $table->string('slug', 160);
            $table->string('category', 60)->default('Umum');
            $table->string('short_description', 255)->nullable();
            $table->longText('description_html')->nullable();
            $table->string('cover_image_url', 255)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['school_unit_id', 'slug']);
            $table->index(['school_unit_id', 'is_active', 'sort_order']);
        });

        Schema::create('facility_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained('facilities')->cascadeOnDelete();
            $table->unsignedBigInteger('media_asset_id')->nullable()->index();
            $table->string('image_url', 255)->nullable();
            $table->string('caption', 200)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('facility_images');
        Schema::dropIfExists('facilities');
        Schema::dropIfExists('featured_videos');
        Schema::dropIfExists('hero_slides');
        Schema::dropIfExists('site_settings');
    }
};
