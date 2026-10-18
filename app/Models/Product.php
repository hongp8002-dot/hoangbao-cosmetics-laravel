<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'category_id', 'brand_id', 'name', 'slug',
        'price', 'original_price', 'stock', 'thumbnail',
        'description', 'status',
    ];

    // Thuộc về 1 Category
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    // Thuộc về 1 Brand (có thể null)
    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    // Có nhiều OrderDetail
    public function orderDetails()
    {
        return $this->hasMany(OrderDetail::class);
    }

    // Có nhiều ImportReceiptDetail
    public function importReceiptDetails()
    {
        return $this->hasMany(ImportReceiptDetail::class);
    }

    // Helper: sản phẩm còn hàng không
    public function isInStock(): bool
    {
        return $this->stock > 0;
    }

    // Helper: sản phẩm sắp hết hàng (cảnh báo khi < 5)
    public function isLowStock(): bool
    {
        return $this->stock > 0 && $this->stock < 5;
    }
}
