<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_code', 'user_id', 'customer_name', 'customer_phone',
        'customer_address', 'total_amount', 'payment_method', 'status', 'note',
    ];

    // Thuộc về 1 User (có thể null nếu khách không đăng nhập)
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Có nhiều OrderDetail
    public function details()
    {
        return $this->hasMany(OrderDetail::class);
    }

    // Label trạng thái tiếng Việt
    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'pending'    => 'Chờ xác nhận',
            'processing' => 'Đang xử lý',
            'shipping'   => 'Đang giao hàng',
            'completed'  => 'Hoàn thành',
            'cancelled'  => 'Đã hủy',
            default      => $this->status,
        };
    }
}
