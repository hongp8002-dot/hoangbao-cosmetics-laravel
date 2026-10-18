<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Staff\DashboardController;
use App\Http\Controllers\Staff\OrderController;
use App\Http\Controllers\Staff\ImportReceiptController;

// ==========================================
// STAFF ROUTES
// Phụ trách: Đức
// Middleware: phải đăng nhập + role staff
// ==========================================
Route::prefix('staff')->name('staff.')->middleware(['auth', 'role:staff'])->group(function () {

    // Dashboard
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

    // Quản lý đơn hàng
    Route::get('orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('orders/{order}', [OrderController::class, 'show'])->name('orders.show');
    Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.updateStatus');

    // Phiếu nhập kho
    Route::get('import-receipts', [ImportReceiptController::class, 'index'])->name('import_receipts.index');
    Route::get('import-receipts/create', [ImportReceiptController::class, 'create'])->name('import_receipts.create');
    Route::post('import-receipts', [ImportReceiptController::class, 'store'])->name('import_receipts.store');
    Route::get('import-receipts/{importReceipt}', [ImportReceiptController::class, 'show'])->name('import_receipts.show');
});
