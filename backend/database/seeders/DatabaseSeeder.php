<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Topping;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['phone' => env('ADMIN_PHONE', '6288989815771')],
            [
                'name' => env('ADMIN_NAME', 'Admin NIAL KITCHEN'),
                'email' => env('ADMIN_EMAIL', 'admin@nialkitchen.com'),
                'password' => env('ADMIN_PASSWORD', 'Admin123!ChangeMe'),
                'role' => 'admin',
            ],
        );

        Product::updateOrCreate(
            ['name' => 'Pie Buah'],
            [
                'description' => 'Pie renyah dengan vla lembut dan pilihan potongan buah segar.',
                'price' => 3000,
                'is_active' => true,
            ],
        );

        foreach ([
            ['name' => 'Potongan buah Anggur', 'slug' => 'anggur'],
            ['name' => 'Potongan buah Kiwi', 'slug' => 'kiwi'],
            ['name' => 'Potongan buah Nanas', 'slug' => 'nanas'],
            ['name' => 'Potongan buah Strawberry', 'slug' => 'strawberry'],
        ] as $topping) {
            Topping::updateOrCreate(['slug' => $topping['slug']], $topping);
        }

        if (app()->environment('local')) {
            User::updateOrCreate(
                ['phone' => '628111111111'],
                [
                    'name' => 'Pelanggan Demo',
                    'email' => 'customer@nial-kitchen.local',
                    'password' => 'Buyer123!ChangeMe',
                    'role' => 'customer',
                ],
            );
        }
    }
}
