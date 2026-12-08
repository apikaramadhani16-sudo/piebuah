<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_toppings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_item_id')->constrained()->cascadeOnDelete();
            $table->foreignId('topping_id')->constrained()->restrictOnDelete();
            $table->timestamps();
            $table->unique(['order_item_id', 'topping_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_toppings');
    }
};
