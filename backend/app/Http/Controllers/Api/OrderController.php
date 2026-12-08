<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    private const PICKUP_ADDRESS = 'Jl. Kresno 44, RT 07 / RW 01, Polehan, Kec. Blimbing, Kota Malang, Jawa Timur, Indonesia';

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $product = Product::where('is_active', true)->orderBy('id')->firstOrFail();
        $data = $request->validated();
        $quantity = $data['quantity'];
        $total = $product->price * $quantity;
        $customer = $request->user();
        $deliveryAddress = $data['delivery_method'] === 'pickup'
            ? self::PICKUP_ADDRESS
            : $data['delivery_address'];

        $order = DB::transaction(function () use ($customer, $data, $deliveryAddress, $product, $quantity, $total) {
            $order = Order::create([
                'public_code' => (string) Str::uuid(),
                'user_id' => $customer->id,
                'customer_name' => $customer->name,
                'customer_phone' => $customer->phone,
                'delivery_method' => $data['delivery_method'],
                'delivery_address' => $deliveryAddress,
                'payment_method' => $data['payment_method'],
                'notes' => $data['notes'] ?? null,
                'status' => 'pending',
                'total_amount' => $total,
            ]);

            $item = $order->items()->create([
                'product_id' => $product->id,
                'quantity' => $quantity,
                'unit_price' => $product->price,
                'subtotal' => $total,
            ]);
            $item->toppings()->sync($data['topping_ids'] ?? []);

            return $order->load('items.product', 'items.toppings');
        });

        return response()->json([
            'order' => $order,
        ], 201);
    }

    public function mine(): JsonResponse
    {
        $orders = Order::where('user_id', request()->user()->id)
            ->with('items.product', 'items.toppings', 'user:id,name,email,phone')
            ->latest()
            ->get();

        return response()->json(['orders' => $orders]);
    }
}
