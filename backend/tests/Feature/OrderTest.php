<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Topping;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_order_total_uses_server_price_and_stores_checkout_details(): void
    {
        $product = Product::create([
            'name' => 'Pie Buah',
            'price' => 3000,
            'is_active' => true,
        ]);
        $topping = Topping::create(['name' => 'Potongan buah Kiwi', 'slug' => 'kiwi']);
        $customer = $this->createCustomer();

        $response = $this->actingAs($customer, 'sanctum')->postJson('/api/orders', [
            'quantity' => 3,
            'topping_ids' => [$topping->id],
            'delivery_method' => 'delivery',
            'delivery_address' => 'Jl. Mawar No. 5, Malang',
            'payment_method' => 'bca_transfer',
            'notes' => 'Catatan lama tidak boleh disimpan',
            'price' => 1,
            'total_amount' => 1,
        ]);

        $response->assertCreated()
            ->assertJsonPath('order.total_amount', 9000)
            ->assertJsonPath('order.items.0.unit_price', 3000)
            ->assertJsonPath('order.items.0.product_id', $product->id)
            ->assertJsonPath('order.items.0.toppings.0.id', $topping->id)
            ->assertJsonPath('order.customer_name', $customer->name)
            ->assertJsonPath('order.delivery_method', 'delivery')
            ->assertJsonPath('order.delivery_address', 'Jl. Mawar No. 5, Malang')
            ->assertJsonPath('order.payment_method', 'bca_transfer')
            ->assertJsonMissingPath('order.notes');
        $this->assertDatabaseHas('orders', [
            'total_amount' => 9000,
            'delivery_method' => 'delivery',
            'delivery_address' => 'Jl. Mawar No. 5, Malang',
            'payment_method' => 'bca_transfer',
            'notes' => null,
        ]);
    }

    public function test_order_rejects_more_than_three_toppings(): void
    {
        Product::create(['name' => 'Pie Buah', 'price' => 3000, 'is_active' => true]);
        $toppings = collect(['anggur', 'kiwi', 'nanas', 'strawberry'])
            ->map(fn (string $slug) => Topping::create(['name' => $slug, 'slug' => $slug])->id)
            ->all();

        $this->actingAs($this->createCustomer(), 'sanctum')->postJson('/api/orders', [
            'quantity' => 1,
            'topping_ids' => $toppings,
            'delivery_method' => 'pickup',
            'payment_method' => 'cash',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('topping_ids');

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_order_requires_customer_login_and_delivery_address(): void
    {
        Product::create(['name' => 'Pie Buah', 'price' => 3000, 'is_active' => true]);
        $payload = [
            'quantity' => 1,
            'delivery_method' => 'delivery',
            'payment_method' => 'cash',
        ];

        $this->postJson('/api/orders', $payload)->assertUnauthorized();

        $this->actingAs($this->createCustomer(), 'sanctum')
            ->postJson('/api/orders', $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('delivery_address');

        $this->assertDatabaseCount('orders', 0);
    }

    private function createCustomer(): User
    {
        return User::create([
            'name' => 'Pelanggan Uji',
            'phone' => '08123456789',
            'email' => 'customer@example.com',
            'password' => 'Customer123!ChangeMe',
            'role' => 'customer',
        ]);
    }
}
