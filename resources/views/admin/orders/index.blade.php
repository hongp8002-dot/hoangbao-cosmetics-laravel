@extends('layouts.admin')

@section('title', 'Quản lý Đơn hàng')

@section('breadcrumb')
    <li class="breadcrumb-item active">Đơn hàng</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <div>
            <h5 class="fw-bold mb-1">Quản lý đơn hàng</h5>
            <p class="text-secondary small mb-0">Tìm thấy {{ $orders->total() }} đơn hàng.</p>
        </div>
    </div>

    {{-- Tab lọc nhanh theo trạng thái --}}
    <ul class="nav nav-tabs small mb-3 flex-nowrap overflow-auto">
        <li class="nav-item">
            <a href="{{ route('admin.orders.index', array_merge($filters, ['status' => null])) }}"
               @class(['nav-link', 'active fw-semibold' => empty($filters['status']), 'text-dark' => !empty($filters['status'])])>Tất cả</a>
        </li>
        @foreach (\App\Models\Order::STATUSES as $key => $label)
            <li class="nav-item">
                <a href="{{ route('admin.orders.index', array_merge($filters, ['status' => $key])) }}"
                   @class(['nav-link text-nowrap', 'active fw-semibold' => ($filters['status'] ?? '') === $key, 'text-dark' => ($filters['status'] ?? '') !== $key])>{{ $label }}</a>
            </li>
        @endforeach
    </ul>

    <form method="GET" action="{{ route('admin.orders.index') }}" class="row g-2 mb-3">
        <input type="hidden" name="status" value="{{ $filters['status'] ?? '' }}">
        <div class="col-12 col-lg-4">
            <input type="text" name="search" class="form-control form-control-sm"
                   placeholder="Mã đơn, tên hoặc SĐT khách..." value="{{ $filters['search'] ?? '' }}">
        </div>
        <div class="col-6 col-lg-3">
            <div class="input-group input-group-sm">
                <span class="input-group-text">Từ</span>
                <input type="date" name="from" class="form-control" value="{{ $filters['from'] ?? '' }}">
            </div>
        </div>
        <div class="col-6 col-lg-3">
            <div class="input-group input-group-sm">
                <span class="input-group-text">Đến</span>
                <input type="date" name="to" class="form-control" value="{{ $filters['to'] ?? '' }}">
            </div>
        </div>
        <div class="col-12 col-lg-2 d-flex gap-2">
            <button class="btn btn-sm btn-dark flex-grow-1" type="submit"><i class="bi bi-search"></i> Tìm</button>
            @if (array_filter($filters))
                <a href="{{ route('admin.orders.index') }}" class="btn btn-sm btn-outline-secondary">Xóa</a>
            @endif
        </div>
    </form>

    <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>Ngày đặt</th>
                    <th class="text-center">Số SP</th>
                    <th class="text-end">Tổng tiền</th>
                    <th class="text-center">Thanh toán</th>
                    <th class="text-center">Trạng thái</th>
                    <th class="text-center">Thao tác</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($orders as $order)
                    <tr>
                        <td class="fw-bold text-nowrap">{{ $order->order_code }}</td>
                        <td>
                            <div class="fw-medium">{{ $order->customer_name }}</div>
                            <div class="text-secondary small">{{ $order->customer_phone }}</div>
                        </td>
                        <td class="text-nowrap">{{ $order->created_at?->format('d/m/Y H:i') }}</td>
                        <td class="text-center">{{ $order->details_count }}</td>
                        <td class="text-end fw-semibold text-danger text-nowrap">{{ number_format($order->total_amount) }} đ</td>
                        <td class="text-center"><span class="badge bg-light text-dark border">{{ $order->payment_method }}</span></td>
                        <td class="text-center"><span class="badge bg-{{ $order->status_color }}">{{ $order->status_label }}</span></td>
                        <td class="text-center">
                            <a href="{{ route('admin.orders.show', $order) }}" class="btn btn-sm btn-outline-dark py-0">
                                <i class="bi bi-eye"></i> Xem
                            </a>
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="8" class="text-center py-4 text-secondary">Không có đơn hàng nào.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <div class="mt-3">
        {{ $orders->links() }}
    </div>
@endsection
