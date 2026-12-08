<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'topping_ids' => ['sometimes', 'array', 'max:3'],
            'topping_ids.*' => ['integer', 'distinct', 'exists:toppings,id'],
            'delivery_method' => ['required', 'in:pickup,delivery'],
            'delivery_address' => ['required_if:delivery_method,delivery', 'nullable', 'string', 'max:1000'],
            'payment_method' => ['required', 'in:cash,bca_transfer'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
