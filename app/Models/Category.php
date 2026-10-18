<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = ['name', 'slug', 'status'];

    // 1 Category có nhiều Products
    public function products()
    {
        return $this->hasMany(Product::class);
    }
}
