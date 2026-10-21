<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Brand extends Model
{
    protected $fillable = ['name', 'slug', 'logo_url'];

    // 1 Brand có nhiều Products
    public function products()
    {
        return $this->hasMany(Product::class);
    }

    // Accessor: $brand->logo  -> URL ảnh logo đầy đủ (dùng chung hàm của Product)
    public function getLogoAttribute(): ?string
    {
        return $this->logo_url ? Product::imageUrl($this->logo_url) : null;
    }
}
