<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_units', function (Blueprint $table) {
            $table->id();
            $table->string('code', 30)->unique();
            $table->string('name', 120);
            $table->string('subdomain', 100)->unique();
            $table->string('domain_full', 160)->unique();
            $table->string('tagline', 255)->nullable();
            $table->text('address')->nullable();
            $table->string('phone', 60)->nullable();
            $table->string('whatsapp_number', 30)->nullable();
            $table->string('email', 160)->nullable();
            $table->unsignedBigInteger('logo_media_id')->nullable()->index();
            $table->string('ppdb_portal_url', 255)->nullable();
            $table->string('accent_color', 30)->default('#2563eb');
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_units');
    }
};
