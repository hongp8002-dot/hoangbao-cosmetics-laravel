<?php

namespace App\Http\Controllers;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

abstract class Controller
{
    /**
     * Lưu file ảnh upload vào thư mục public/{$dir} và trả về đường dẫn tương đối để lưu DB.
     * Ví dụ: uploadImage($request->file('thumbnail'), 'uploads/products')
     *        => "uploads/products/1729312345_son-kem.jpg"
     * Lưu thẳng trong public/ nên không cần chạy php artisan storage:link.
     */
    protected function uploadImage(UploadedFile $file, string $dir): string
    {
        $fileName = time() . '_' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME))
            . '.' . $file->getClientOriginalExtension();

        $file->move(public_path($dir), $fileName);

        return $dir . '/' . $fileName;
    }

    /**
     * Xóa file ảnh cũ (chỉ xóa ảnh do mình upload trong public/uploads, không đụng ảnh Cloudinary).
     */
    protected function deleteUploadedImage(?string $path): void
    {
        if ($path && str_starts_with($path, 'uploads/') && File::exists(public_path($path))) {
            File::delete(public_path($path));
        }
    }
}
