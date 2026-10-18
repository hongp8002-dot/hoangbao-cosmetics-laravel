<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Supplier extends Model
{
    protected $fillable = ['name', 'phone', 'email', 'address'];

    // 1 Supplier có nhiều ImportReceipts
    public function importReceipts()
    {
        return $this->hasMany(ImportReceipt::class);
    }
}
