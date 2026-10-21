<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    // Ảnh sản phẩm có sẵn trong DB là đường dẫn tương đối trên Cloudinary (giống bản html-bootstrap)
    public const CLOUDINARY_BASE_URL = 'https://res.cloudinary.com/hb22fnuq/image/upload';

    // Ảnh do Admin upload được lưu vào thư mục public/uploads/products
    public const UPLOAD_DIR = 'uploads/products';

    public const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80&auto=format&fit=crop';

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

    /**
     * Accessor: $product->thumbnail_url
     * Trả về URL ảnh đầy đủ để dùng trong thẻ <img>:
     *  - Link tuyệt đối (http...)            -> giữ nguyên
     *  - Ảnh upload (uploads/products/...)   -> asset() trỏ vào thư mục public
     *  - Đường dẫn Cloudinary tương đối      -> ghép với CLOUDINARY_BASE_URL
     */
    public function getThumbnailUrlAttribute(): string
    {
        return self::imageUrl($this->thumbnail);
    }

    /**
     * Accessor: $product->discount_percent  (% giảm giá so với giá gốc)
     */
    public function getDiscountPercentAttribute(): int
    {
        if ($this->original_price > $this->price && $this->original_price > 0) {
            return (int) round(100 - ($this->price / $this->original_price * 100));
        }
        return 0;
    }

    /**
     * Hàm dùng chung để đổi đường dẫn ảnh trong DB thành URL (Brand cũng dùng lại).
     */
    public static function imageUrl(?string $path): string
    {
        if (empty($path)) {
            return self::PLACEHOLDER_IMAGE;
        }
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }
        if (str_starts_with($path, 'uploads/')) {
            return asset($path);
        }
        return self::CLOUDINARY_BASE_URL . '/' . ltrim($path, '/');
    }
}
