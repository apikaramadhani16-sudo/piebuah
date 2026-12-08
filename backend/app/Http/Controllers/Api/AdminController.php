<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateOrderStatusRequest;
use App\Models\Order;
use Illuminate\Http\JsonResponse;

class AdminController extends Controller
{
    public function stats(): JsonResponse
    {
        $orders = Order::where('orders.status', '!=', 'cancelled');

        return response()->json([
            'revenue' => (clone $orders)->sum('total_amount'),
            'pies_sold' => (clone $orders)->join('order_items', 'orders.id', '=', 'order_items.order_id')->sum('order_items.quantity'),
            'recent_orders' => Order::with('user:id,name,email,phone', 'items.product', 'items.toppings')->latest()->limit(8)->get(),
        ]);
    }

    public function orders(): JsonResponse
    {
        return response()->json([
            'orders' => Order::with('user:id,name,email,phone', 'items.product', 'items.toppings')->latest()->paginate(20),
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): JsonResponse
    {
        $order->update($request->validated());

        return response()->json([
            'message' => 'Status pesanan berhasil diperbarui.',
            'order' => $order->load('user:id,name,email,phone', 'items.product', 'items.toppings'),
        ]);
    }
}
