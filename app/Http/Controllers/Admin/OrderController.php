<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    // Danh sách đơn hàng + tìm kiếm + lọc trạng thái + lọc ngày + phân trang
    public function index(Request $request)
    {
        $filters = $request->only(['search', 'status', 'from', 'to']);

        $orders = Order::withCount('details')
            ->when($filters['search'] ?? null, function ($query, $search) {
                // Tìm theo mã đơn, tên hoặc SĐT khách (gom trong 1 nhóm điều kiện OR)
                $query->where(function ($q) use ($search) {
                    $q->where('order_code', 'like', "%{$search}%")
                      ->orWhere('customer_name', 'like', "%{$search}%")
                      ->orWhere('customer_phone', 'like', "%{$search}%");
                });
            })
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['from'] ?? null, fn ($query, $from) => $query->whereDate('created_at', '>=', $from))
            ->when($filters['to'] ?? null, fn ($query, $to) => $query->whereDate('created_at', '<=', $to))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return view('admin.orders.index', compact('orders', 'filters'));
    }

    // Chi tiết đơn hàng
    public function show(Order $order)
    {
        // Eager load: chi tiết đơn + sản phẩm của từng dòng + khách đặt
        $order->load(['details.product', 'user']);

        return view('admin.orders.show', compact('order'));
    }

    // Cập nhật trạng thái đơn hàng
    public function updateStatus(Request $request, Order $order)
    {
        // Chỉ cho phép chuyển sang các trạng thái hợp lệ theo quy trình (xem Order::STATUS_FLOW)
        $request->validate([
            'status' => ['required', Rule::in($order->nextStatuses())],
        ], [
            'status.required' => 'Vui lòng chọn trạng thái.',
            'status.in'       => 'Không thể chuyển đơn từ "' . $order->status_label . '" sang trạng thái này.',
        ]);

        $order->update(['status' => $request->status]);

        // LƯU Ý NHÓM: việc trừ kho / hoàn kho khi hủy đơn do phân hệ Staff (Đức) xử lý,
        // Admin chỉ đổi trạng thái để tránh cộng/trừ kho 2 lần.

        return redirect()->route('admin.orders.show', $order)
            ->with('success', 'Đã cập nhật trạng thái đơn ' . $order->order_code . ' thành "' . $order->status_label . '".');
    }
}
