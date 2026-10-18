<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderDetail extends Model
{
    protected $fillable = ['order_id', 'product_id', 'price', 'quantity'];

    // Thuộc về 1 Order
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    // Thuộc về 1 Product
    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    // Tổng tiền của dòng này
    public function getSubtotalAttribute(): float
    {
        return $this->price * $this->quantity;
    }
}
