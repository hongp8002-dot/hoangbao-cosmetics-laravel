<?php

namespace App\Providers;

use App\Models\Contact;
use App\Models\Order;
use Illuminate\Pagination\Paginator;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Phân trang ->links() mặc định của Laravel dùng Tailwind.
        // Project dùng Bootstrap nên chuyển sang giao diện phân trang Bootstrap 5.
        Paginator::useBootstrapFive();

        // View Composer: mỗi khi sidebar admin được render,
        // tự động truyền thêm biến $sidebarCounts (số đơn chờ xử lý, liên hệ chưa đọc)
        // => không phải lặp lại truy vấn này ở từng Controller.
        View::composer('layouts.partials.admin-sidebar', function ($view) {
            $view->with('sidebarCounts', [
                'pending_orders'  => Order::where('status', 'pending')->count(),
                'unread_contacts' => Contact::where('status', 'unread')->count(),
            ]);
        });
    }
}
