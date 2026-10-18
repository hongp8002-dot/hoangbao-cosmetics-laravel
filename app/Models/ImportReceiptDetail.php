<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ImportReceiptDetail extends Model
{
    protected $fillable = ['receipt_id', 'product_id', 'quantity', 'import_price'];

    // Thuộc về 1 ImportReceipt
    public function receipt()
    {
        return $this->belongsTo(ImportReceipt::class, 'receipt_id');
    }

    // Thuộc về 1 Product
    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
