<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_log_in_and_access_admin_statistics(): void
    {
        User::create([
            'name' => 'Admin',
            'phone' => '628123456789',
            'email' => 'admin@example.com',
            'password' => 'Admin123!ChangeMe',
            'role' => 'admin',
        ]);
        $product = Product::create(['name' => 'Pie Buah', 'price' => 3000, 'is_active' => true]);
        $oldDate = now()->subMonths(2);
        $order = Order::create([
            'public_code' => 'historical-order',
            'customer_name' => 'Pelanggan',
            'customer_phone' => '08123456789',
            'delivery_method' => 'delivery',
            'delivery_address' => 'Jl. Mawar No. 5, Malang',
            'payment_method' => 'cash',
            'status' => 'completed',
            'total_amount' => 9000,
            'created_at' => $oldDate,
            'updated_at' => $oldDate,
        ]);
        $order->items()->create([
            'product_id' => $product->id,
            'quantity' => 3,
            'unit_price' => 3000,
            'subtotal' => 9000,
        ]);

        $login = $this->postJson('/api/auth/login', [
            'email' => 'admin@example.com',
            'password' => 'Admin123!ChangeMe',
        ])->assertOk()->assertJsonPath('user.role', 'admin');

        $this->withToken($login->json('token'))
            ->getJson('/api/admin/stats')
            ->assertOk()
            ->assertJsonPath('revenue', 9000)
            ->assertJsonPath('pies_sold', 3)
            ->assertJsonMissingPath('period');

        $this->withToken($login->json('token'))
            ->getJson('/api/admin/orders')
            ->assertOk()
            ->assertJsonPath('orders.data.0.customer_name', 'Pelanggan')
            ->assertJsonPath('orders.data.0.items.0.product.name', 'Pie Buah')
            ->assertJsonPath('orders.data.0.delivery_address', 'Jl. Mawar No. 5, Malang')
            ->assertJsonPath('orders.data.0.payment_method', 'cash');
    }

    public function test_customer_cannot_access_admin_routes(): void
    {
        $customer = User::create([
            'name' => 'Customer',
            'phone' => '628111111111',
            'email' => 'customer@example.com',
            'password' => 'Customer123!ChangeMe',
            'role' => 'customer',
        ]);

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/admin/stats')
            ->assertForbidden();
    }

    public function test_customer_orders_are_associated_with_their_private_history(): void
    {
        $customer = User::create([
            'name' => 'Customer',
            'phone' => '628111111111',
            'email' => 'customer@example.com',
            'password' => 'Customer123!ChangeMe',
            'role' => 'customer',
        ]);
        Product::create(['name' => 'Pie Buah', 'price' => 3000, 'is_active' => true]);
        $token = $customer->createToken('test')->plainTextToken;

        $this->withToken($token)->postJson('/api/orders', [
            'quantity' => 2,
            'delivery_method' => 'pickup',
            'payment_method' => 'cash',
        ])->assertCreated()
            ->assertJsonPath('order.user_id', $customer->id)
            ->assertJsonPath('order.delivery_address', 'Jl. Kresno 44, RT 07 / RW 01, Polehan, Kec. Blimbing, Kota Malang, Jawa Timur, Indonesia');

        $this->withToken($token)
            ->getJson('/api/orders/mine')
            ->assertOk()
            ->assertJsonCount(1, 'orders');
    }

    public function test_customer_can_register_with_email_and_phone(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Pelanggan Baru',
            'email' => 'pelanggan@example.com',
            'phone' => '628222222222',
            'password' => 'Buyer123!ChangeMe',
            'password_confirmation' => 'Buyer123!ChangeMe',
        ])->assertCreated()
            ->assertJsonPath('user.email', 'pelanggan@example.com')
            ->assertJsonPath('user.phone', '628222222222')
            ->assertJsonPath('user.role', 'customer');
    }
}
