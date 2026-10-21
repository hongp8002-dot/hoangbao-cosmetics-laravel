@extends('layouts.admin')

@section('title', 'Tổng quan')

@section('breadcrumb')
    <li class="breadcrumb-item active">Tổng quan</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <div>
            <h5 class="fw-bold mb-1">Tổng quan hệ thống</h5>
            <p class="text-secondary small mb-0">Thống kê doanh thu, đơn hàng, sản phẩm và tài khoản.</p>
        </div>
        <a href="{{ route('admin.products.create') }}" class="btn btn-sm btn-rose">
            <i class="bi bi-plus-lg"></i> Thêm sản phẩm
        </a>
    </div>

    {{-- 4 Ô THỐNG KÊ CHÍNH (component <x-stat-card>) --}}
    <div class="row g-3 mb-4">
        <div class="col-12 col-sm-6 col-xl-3">
            <x-stat-card label="Doanh thu" :value="number_format($stats['revenue']) . ' đ'" icon="bi-graph-up-arrow" color="danger">
                Từ {{ $stats['orders_completed'] }} đơn hoàn thành
            </x-stat-card>
        </div>
        <div class="col-12 col-sm-6 col-xl-3">
            <x-stat-card label="Đơn hàng" :value="$stats['orders_total']" icon="bi-receipt" color="warning">
                <span class="text-warning-emphasis fw-medium">{{ $stats['orders_pending'] }} chờ xác nhận</span>
            </x-stat-card>
        </div>
        <div class="col-12 col-sm-6 col-xl-3">
            <x-stat-card label="Sản phẩm" :value="$stats['products_total']" icon="bi-box-seam" color="primary">
                Tồn kho: {{ number_format($stats['stock_total']) }} &middot;
                <span class="text-danger fw-medium">{{ $stats['low_stock'] }} sắp hết</span>
            </x-stat-card>
        </div>
        <div class="col-12 col-sm-6 col-xl-3">
            <x-stat-card label="Tài khoản" :value="$stats['customers']" icon="bi-people" color="success">
                Khách hàng &middot; {{ $stats['staffs'] }} nhân viên
            </x-stat-card>
        </div>
    </div>

    <div class="row g-3 mb-4">
        {{-- BIỂU ĐỒ DOANH THU 6 THÁNG (vẽ bằng HTML/CSS, không cần thư viện) --}}
        <div class="col-12 col-xl-7">
            <div class="border p-3 h-100">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6 class="fw-bold mb-0">Doanh thu 6 tháng gần nhất</h6>
                    <span class="small text-secondary">Đơn hoàn thành</span>
                </div>
                <div class="bar-chart d-flex align-items-end">
                    @foreach ($monthlyRevenue as $month => $revenue)
                        <div class="bar-col d-flex flex-column align-items-center justify-content-end h-100">
                            <div class="bar-value text-secondary mb-1">
                                {{ $revenue > 0 ? number_format($revenue / 1000) . 'k' : '0' }}
                            </div>
                            <div class="bar" style="height: {{ round($revenue / $maxRevenue * 100) }}%;"
                                 title="{{ $month }}: {{ number_format($revenue) }} đ"></div>
                            <div class="bar-label text-secondary mt-1">{{ $month }}</div>
                        </div>
                    @endforeach
                </div>
            </div>
        </div>

        {{-- ĐƠN HÀNG THEO TRẠNG THÁI --}}
        <div class="col-12 col-xl-5">
            <div class="border p-3 h-100">
                <h6 class="fw-bold mb-3">Đơn hàng theo trạng thái</h6>
                @foreach (\App\Models\Order::STATUSES as $key => $label)
                    @php
                        $count = $ordersByStatus[$key] ?? 0;
                        $percent = $stats['orders_total'] > 0 ? round($count / $stats['orders_total'] * 100) : 0;
                    @endphp
                    <div class="mb-2">
                        <div class="d-flex justify-content-between small mb-1">
                            <a href="{{ route('admin.orders.index', ['status' => $key]) }}" class="text-dark text-decoration-none">{{ $label }}</a>
                            <span class="fw-semibold">{{ $count }} <span class="text-secondary fw-normal">({{ $percent }}%)</span></span>
                        </div>
                        <div class="progress" style="height: 6px;">
                            <div class="progress-bar bg-{{ \App\Models\Order::colorOf($key) }}" style="width: {{ $percent }}%"></div>
                        </div>
                    </div>
                @endforeach
            </div>
        </div>
    </div>

    <div class="row g-3 mb-4">
        {{-- TOP 5 SẢN PHẨM BÁN CHẠY --}}
        <div class="col-12 col-xl-6">
            <div class="border p-3 h-100">
                <h6 class="fw-bold mb-3"><i class="bi bi-trophy text-warning"></i> Top 5 sản phẩm bán chạy</h6>
                <div class="table-responsive">
                    <table class="table table-bordered table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th class="text-center">#</th>
                                <th>Sản phẩm</th>
                                <th class="text-center">Đã bán</th>
                                <th class="text-end">Doanh số</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse ($topProducts as $item)
                                <tr>
                                    <td class="text-center fw-bold">{{ $loop->iteration }}</td>
                                    <td>
                                        @if ($item->product)
                                            <div class="d-flex align-items-center gap-2">
                                                <img src="{{ $item->product->thumbnail_url }}" class="thumb-sm" alt="">
                                                <a href="{{ route('admin.products.show', $item->product) }}" class="text-dark text-decoration-none text-truncate-2">
                                                    {{ $item->product->name }}
                                                </a>
                                            </div>
                                        @else
                                            <span class="text-secondary">Sản phẩm đã bị xóa</span>
                                        @endif
                                    </td>
                                    <td class="text-center fw-semibold">{{ $item->total_sold }}</td>
                                    <td class="text-end text-danger fw-semibold text-nowrap">{{ number_format($item->revenue) }} đ</td>
                                </tr>
                            @empty
                                <tr><td colspan="4" class="text-center text-secondary py-3">Chưa có dữ liệu bán hàng.</td></tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        {{-- SẢN PHẨM SẮP HẾT HÀNG --}}
        <div class="col-12 col-xl-6">
            <div class="border p-3 h-100">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6 class="fw-bold mb-0"><i class="bi bi-exclamation-triangle text-danger"></i> Sắp hết / hết hàng (&lt; 5)</h6>
                    <a href="{{ route('admin.products.index', ['stock' => 'low']) }}" class="small text-rose text-decoration-none">Xem tất cả →</a>
                </div>
                <div class="table-responsive">
                    <table class="table table-bordered table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>Sản phẩm</th>
                                <th class="text-center">Tồn kho</th>
                                <th class="text-center">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse ($lowStockProducts as $product)
                                <tr>
                                    <td class="text-truncate" style="max-width: 260px;">{{ $product->name }}</td>
                                    <td class="text-center">
                                        <span @class(['badge', 'bg-danger' => $product->stock <= 0, 'bg-warning text-dark' => $product->stock > 0])>
                                            {{ $product->stock }}
                                        </span>
                                    </td>
                                    <td class="text-center">
                                        <a href="{{ route('admin.products.edit', $product) }}" class="btn btn-sm btn-outline-dark py-0">Sửa</a>
                                    </td>
                                </tr>
                            @empty
                                <tr><td colspan="3" class="text-center text-secondary py-3">Kho hàng ổn định.</td></tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    {{-- ĐƠN HÀNG MỚI NHẤT --}}
    <div class="border p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0">Đơn hàng mới nhất</h6>
            <a href="{{ route('admin.orders.index') }}" class="small text-rose text-decoration-none">Xem tất cả đơn →</a>
        </div>
        <div class="table-responsive">
            <table class="table table-bordered table-hover align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th>Mã đơn</th>
                        <th>Khách hàng</th>
                        <th>Ngày đặt</th>
                        <th class="text-end">Tổng tiền</th>
                        <th class="text-center">Trạng thái</th>
                        <th class="text-center">Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($recentOrders as $order)
                        <tr>
                            <td class="fw-bold">{{ $order->order_code }}</td>
                            <td>
                                <div class="fw-medium">{{ $order->customer_name }}</div>
                                <div class="text-secondary small">{{ $order->customer_phone }}</div>
                            </td>
                            <td>{{ $order->created_at->format('d/m/Y H:i') }}</td>
                            <td class="text-end fw-semibold text-danger text-nowrap">{{ number_format($order->total_amount) }} đ</td>
                            <td class="text-center"><span class="badge bg-{{ $order->status_color }}">{{ $order->status_label }}</span></td>
                            <td class="text-center">
                                <a href="{{ route('admin.orders.show', $order) }}" class="btn btn-sm btn-outline-dark py-0">Xem</a>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="6" class="text-center text-secondary py-3">Chưa có đơn hàng nào.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
@endsection
