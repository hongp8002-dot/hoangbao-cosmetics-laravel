@extends('layouts.admin')

@section('title', $user->name)

@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.users.index') }}" class="text-secondary text-decoration-none">Tài khoản</a></li>
    <li class="breadcrumb-item active">{{ $user->name }}</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <h5 class="fw-bold mb-0">Thông tin tài khoản</h5>
        <div class="d-flex gap-2">
            <a href="{{ route('admin.users.edit', $user) }}" class="btn btn-sm btn-rose"><i class="bi bi-pencil"></i> Sửa</a>
            @unless ($user->isAdmin())
                @include('admin.users._toggle-button', ['user' => $user, 'small' => false])
                <form action="{{ route('admin.users.destroy', $user) }}" method="POST"
                      onsubmit="return confirm('Xóa vĩnh viễn tài khoản này?')">
                    @csrf
                    @method('DELETE')
                    <button class="btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i> Xóa</button>
                </form>
            @endunless
            <a href="{{ route('admin.users.index') }}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left"></i> Danh sách</a>
        </div>
    </div>

    <div class="row g-3">
        <div class="col-12 col-lg-4">
            <div class="border p-3 text-center mb-3">
                <div class="admin-avatar bg-dark text-white d-flex align-items-center justify-content-center fw-bold fs-4 mx-auto mb-2" style="width: 72px; height: 72px;">
                    {{ mb_strtoupper(mb_substr($user->name, 0, 2)) }}
                </div>
                <div class="fw-bold">{{ $user->name }}</div>
                <div class="small text-secondary mb-2">@ {{ $user->username }}</div>
                <span class="badge bg-dark">{{ $user->role_label }}</span>
                @if ($user->isActive())
                    <span class="badge bg-success">Hoạt động</span>
                @else
                    <span class="badge bg-danger">Đã khóa</span>
                @endif
            </div>
            <div class="border p-3">
                <dl class="row small mb-0">
                    <dt class="col-5 text-secondary">Email</dt><dd class="col-7 text-break">{{ $user->email }}</dd>
                    <dt class="col-5 text-secondary">Điện thoại</dt><dd class="col-7">{{ $user->phone ?: '—' }}</dd>
                    <dt class="col-5 text-secondary">Ngày tạo</dt><dd class="col-7">{{ $user->created_at?->format('d/m/Y H:i') }}</dd>
                    <dt class="col-5 text-secondary">Tổng chi tiêu</dt><dd class="col-7 text-danger fw-semibold mb-0">{{ number_format($totalSpent) }} đ</dd>
                </dl>
            </div>
        </div>

        <div class="col-12 col-lg-8">
            <div class="border p-3">
                <h6 class="fw-bold mb-3">Lịch sử đơn hàng ({{ $orders->total() }})</h6>
                <div class="table-responsive">
                    <table class="table table-bordered table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>Mã đơn</th>
                                <th>Ngày đặt</th>
                                <th class="text-end">Tổng tiền</th>
                                <th class="text-center">Trạng thái</th>
                                <th class="text-center"></th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse ($orders as $order)
                                <tr>
                                    <td class="fw-bold">{{ $order->order_code }}</td>
                                    <td>{{ $order->created_at?->format('d/m/Y H:i') }}</td>
                                    <td class="text-end text-danger fw-semibold">{{ number_format($order->total_amount) }} đ</td>
                                    <td class="text-center"><span class="badge bg-{{ $order->status_color }}">{{ $order->status_label }}</span></td>
                                    <td class="text-center"><a href="{{ route('admin.orders.show', $order) }}" class="btn btn-sm btn-outline-dark py-0">Xem</a></td>
                                </tr>
                            @empty
                                <tr><td colspan="5" class="text-center text-secondary py-3">Chưa có đơn hàng.</td></tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
                <div class="mt-3">{{ $orders->links() }}</div>
            </div>
        </div>
    </div>
@endsection
