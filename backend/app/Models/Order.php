<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'public_code',
        'user_id',
        'customer_name',
        'customer_phone',
        'delivery_method',
        'delivery_address',
        'payment_method',
        'status',
        'total_amount',
    ];

    protected $hidden = ['notes'];

    protected function casts(): array
    {
        return ['total_amount' => 'integer'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
