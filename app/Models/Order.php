<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    // Danh sách trạng thái (khớp với enum trong migration orders)
    public const STATUSES = [
        'pending'    => 'Chờ xác nhận',
        'processing' => 'Đang xử lý',
        'shipping'   => 'Đang giao hàng',
        'completed'  => 'Hoàn thành',
        'cancelled'  => 'Đã hủy',
    ];

    // Quy trình chuyển trạng thái hợp lệ: trạng thái hiện tại => các trạng thái được phép chuyển tới
    public const STATUS_FLOW = [
        'pending'    => ['processing', 'cancelled'],
        'processing' => ['shipping', 'cancelled'],
        'shipping'   => ['completed', 'cancelled'],
        'completed'  => [],
        'cancelled'  => [],
    ];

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
        return self::STATUSES[$this->status] ?? $this->status;
    }

    // Màu badge Bootstrap theo trạng thái: $order->status_color
    public function getStatusColorAttribute(): string
    {
        return self::colorOf($this->status);
    }

    // Hàm tĩnh: lấy màu theo tên trạng thái bất kỳ (dùng ở Dashboard)
    public static function colorOf(?string $status): string
    {
        return match ($status) {
            'pending'    => 'warning',
            'processing' => 'info',
            'shipping'   => 'primary',
            'completed'  => 'success',
            'cancelled'  => 'secondary',
            default      => 'light',
        };
    }

    // Các trạng thái được phép chuyển tiếp từ trạng thái hiện tại
    public function nextStatuses(): array
    {
        return self::STATUS_FLOW[$this->status] ?? [];
    }

    // Tên phương thức thanh toán
    public function getPaymentLabelAttribute(): string
    {
        return $this->payment_method === 'BANK_TRANSFER' ? 'Chuyển khoản' : 'Thanh toán khi nhận hàng (COD)';
    }
}
