<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Contact;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    // Dashboard Admin - thống kê tổng quan
    public function index()
    {
        // ===== 1. Các con số tổng =====
        // Doanh thu: chỉ tính đơn đã hoàn thành
        $totalRevenue = Order::where('status', 'completed')->sum('total_amount');

        $stats = [
            'revenue'          => $totalRevenue,
            'orders_total'     => Order::count(),
            'orders_completed' => Order::where('status', 'completed')->count(),
            'orders_pending'   => Order::where('status', 'pending')->count(),
            'products_total'   => Product::count(),
            'stock_total'      => Product::sum('stock'),          // tổng số lượng hàng trong kho
            'low_stock'        => Product::where('stock', '>', 0)->where('stock', '<', 5)->count(),
            'out_of_stock'     => Product::where('stock', '<=', 0)->count(),
            'categories'       => Category::count(),
            'customers'        => User::where('role', 'customer')->count(),
            'staffs'           => User::where('role', 'staff')->count(),
            'unread_contacts'  => Contact::where('status', 'unread')->count(),
        ];

        // ===== 2. Số đơn theo từng trạng thái =====
        // pluck('total', 'status') => ['pending' => 3, 'completed' => 10, ...]
        $ordersByStatus = Order::select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        // ===== 3. Top 5 sản phẩm bán chạy (không tính đơn đã hủy) =====
        $topProducts = OrderDetail::select('product_id', DB::raw('SUM(quantity) as total_sold'), DB::raw('SUM(price * quantity) as revenue'))
            ->whereHas('order', fn ($q) => $q->where('status', '!=', 'cancelled'))
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->with('product:id,name,thumbnail,price,stock') // Eager loading tránh N+1
            ->take(5)
            ->get();

        // ===== 4. Doanh thu 6 tháng gần nhất (đơn hoàn thành) =====
        // Lấy dữ liệu rồi gom nhóm bằng Collection => chạy được trên mọi loại CSDL
        $from = now()->subMonths(5)->startOfMonth();
        $completedOrders = Order::where('status', 'completed')
            ->where('created_at', '>=', $from)
            ->get(['total_amount', 'created_at']);

        $monthlyRevenue = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = now()->subMonths($i);
            $monthlyRevenue[$month->format('m/Y')] = $completedOrders
                ->filter(fn ($o) => $o->created_at->format('m/Y') === $month->format('m/Y'))
                ->sum('total_amount');
        }
        $maxRevenue = max($monthlyRevenue) ?: 1; // tránh chia cho 0 khi vẽ biểu đồ

        // ===== 5. Danh sách nhanh =====
        $recentOrders = Order::latest()->take(5)->get();
        $lowStockProducts = Product::where('stock', '<', 5)->orderBy('stock')->take(5)->get();

        return view('admin.dashboard', compact(
            'stats', 'ordersByStatus', 'topProducts',
            'monthlyRevenue', 'maxRevenue', 'recentOrders', 'lowStockProducts'
        ));
    }
}
