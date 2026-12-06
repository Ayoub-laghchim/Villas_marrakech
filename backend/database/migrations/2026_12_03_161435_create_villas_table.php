<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
         Schema::create('villas', function (Blueprint $table) {
        $table->id();
        $table->string('name');
        $table->string('slug')->unique();
        $table->text('description');
        $table->string('area')->nullable();
        $table->string('map_code')->nullable();      // e.g. the Google Maps plus code
        $table->unsignedTinyInteger('bedrooms');
        $table->unsignedTinyInteger('bathrooms');
        $table->unsignedTinyInteger('max_guests');
        $table->unsignedInteger('price_per_night');  // in MAD
        $table->unsignedInteger('price_per_month')->nullable(); // in MAD
        $table->json('amenities')->nullable();
        $table->boolean('is_active')->default(true);
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('villas');
    }
};
