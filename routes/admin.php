<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\BrandController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\ContactController;

// ==========================================
// ADMIN ROUTES
// Phụ trách: Phúc
// Middleware: phải đăng nhập + role admin
// - prefix('admin')  : mọi URL bắt đầu bằng /admin
// - name('admin.')   : mọi tên route bắt đầu bằng admin. (vd: admin.products.index)
// ==========================================
Route::prefix('admin')->name('admin.')->middleware(['auth', 'role:admin'])->group(function () {

    // Dashboard
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

    // Quản lý Category (CRUD)
    Route::resource('categories', CategoryController::class)->except(['show']);

    // Quản lý Brand (CRUD)
    Route::resource('brands', BrandController::class)->except(['show']);

    // Quản lý Product (CRUD đủ 7 action RESTful)
    Route::resource('products', ProductController::class);

    // Quản lý Order (xem + cập nhật trạng thái)
    Route::get('orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('orders/{order}', [OrderController::class, 'show'])->name('orders.show');
    Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.updateStatus');

    // Quản lý User (CRUD tài khoản + tạo Staff + khóa/mở khóa)
    Route::resource('users', UserController::class);
    Route::patch('users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggleStatus');

    // Hòm thư liên hệ (xem, đổi trạng thái, xóa)
    Route::resource('contacts', ContactController::class)->only(['index', 'show', 'destroy']);
    Route::patch('contacts/{contact}/status', [ContactController::class, 'updateStatus'])->name('contacts.updateStatus');
});
