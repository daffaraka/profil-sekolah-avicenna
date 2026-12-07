<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('education_levels', function (Blueprint $table) {
            $table->string('principal_name', 160)->nullable()->after('tagline');
            $table->foreignId('principal_photo_id')->nullable()->after('principal_name')->constrained('media_assets')->nullOnDelete();
            $table->longText('principal_greeting_html')->nullable()->after('principal_photo_id');
            $table->json('foundations_json')->nullable()->after('principal_greeting_html');
            $table->foreignId('banner_media_id')->nullable()->after('foundations_json')->constrained('media_assets')->nullOnDelete();
            $table->string('meta_title', 160)->nullable()->after('banner_media_id');
            $table->string('meta_description', 255)->nullable()->after('meta_title');
        });

        Schema::create('education_level_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('education_level_id')->constrained('education_levels')->cascadeOnDelete();
            $table->string('section_key', 50);
            $table->string('title', 150);
            $table->longText('content_html')->nullable();
            $table->unsignedTinyInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['education_level_id', 'section_key']);
            $table->index(['education_level_id', 'is_active', 'sort_order'], 'edu_sec_active_order_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('education_level_sections');

        Schema::table('education_levels', function (Blueprint $table) {
            $table->dropConstrainedForeignId('banner_media_id');
            $table->dropConstrainedForeignId('principal_photo_id');
            $table->dropColumn([
                'principal_name',
                'principal_greeting_html',
                'foundations_json',
                'meta_title',
                'meta_description',
            ]);
        });
    }
};
