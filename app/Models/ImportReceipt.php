<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ImportReceipt extends Model
{
    protected $fillable = ['receipt_code', 'supplier_id', 'user_id', 'total_cost', 'note'];

    // Thuộc về 1 Supplier
    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    // Thuộc về 1 Staff (user lập phiếu)
    public function staff()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Có nhiều ImportReceiptDetail
    public function details()
    {
        return $this->hasMany(ImportReceiptDetail::class, 'receipt_id');
    }
}
