@extends('layouts.admin')

@section('title', 'Quản lý Tài khoản')

@section('breadcrumb')
    <li class="breadcrumb-item active">Tài khoản</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <div>
            <h5 class="fw-bold mb-1">Quản lý tài khoản</h5>
            <p class="text-secondary small mb-0">Tìm thấy {{ $users->total() }} tài khoản.</p>
        </div>
        <a href="{{ route('admin.users.create') }}" class="btn btn-sm btn-rose">
            <i class="bi bi-person-plus"></i> Tạo tài khoản nhân viên
        </a>
    </div>

    {{-- Tab lọc theo role --}}
    <ul class="nav nav-tabs small mb-3">
        <li class="nav-item">
            <a href="{{ route('admin.users.index', array_merge($filters, ['role' => null])) }}"
               @class(['nav-link', 'active fw-semibold' => empty($filters['role']), 'text-dark' => !empty($filters['role'])])>
                Tất cả <span class="badge bg-light text-dark border">{{ $roleCounts->sum() }}</span>
            </a>
        </li>
        @foreach (\App\Models\User::ROLES as $key => $label)
            <li class="nav-item">
                <a href="{{ route('admin.users.index', array_merge($filters, ['role' => $key])) }}"
                   @class(['nav-link', 'active fw-semibold' => ($filters['role'] ?? '') === $key, 'text-dark' => ($filters['role'] ?? '') !== $key])>
                    {{ $label }} <span class="badge bg-light text-dark border">{{ $roleCounts[$key] ?? 0 }}</span>
                </a>
            </li>
        @endforeach
    </ul>

    <form method="GET" action="{{ route('admin.users.index') }}" class="row g-2 mb-3">
        <input type="hidden" name="role" value="{{ $filters['role'] ?? '' }}">
        <div class="col-12 col-md-5">
            <input type="text" name="search" class="form-control form-control-sm"
                   placeholder="Tên, email, tên đăng nhập, SĐT..." value="{{ $filters['search'] ?? '' }}">
        </div>
        <div class="col-6 col-md-3">
            <select name="status" class="form-select form-select-sm">
                <option value="">-- Trạng thái --</option>
                <option value="active" @selected(($filters['status'] ?? '') === 'active')>Hoạt động</option>
                <option value="blocked" @selected(($filters['status'] ?? '') === 'blocked')>Đã khóa</option>
            </select>
        </div>
        <div class="col-6 col-md-4 d-flex gap-2">
            <button class="btn btn-sm btn-dark" type="submit"><i class="bi bi-search"></i> Tìm</button>
            @if (array_filter($filters))
                <a href="{{ route('admin.users.index') }}" class="btn btn-sm btn-outline-secondary">Xóa lọc</a>
            @endif
        </div>
    </form>

    <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th class="text-center">#</th>
                    <th>Họ tên</th>
                    <th>Email / SĐT</th>
                    <th class="text-center">Vai trò</th>
                    <th class="text-center">Đơn hàng</th>
                    <th class="text-center">Trạng thái</th>
                    <th>Ngày tạo</th>
                    <th class="text-center">Thao tác</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($users as $user)
                    <tr>
                        <td class="text-center">{{ $users->firstItem() + $loop->index }}</td>
                        <td>
                            <a href="{{ route('admin.users.show', $user) }}" class="fw-medium text-dark text-decoration-none">{{ $user->name }}</a>
                            <div class="text-secondary small">@ {{ $user->username }}</div>
                        </td>
                        <td>
                            <div>{{ $user->email }}</div>
                            <div class="text-secondary small">{{ $user->phone ?: '—' }}</div>
                        </td>
                        <td class="text-center">
                            <span @class([
                                'badge',
                                'bg-dark' => $user->isAdmin(),
                                'bg-info text-dark' => $user->isStaff(),
                                'bg-light text-dark border' => $user->isCustomer(),
                            ])>{{ $user->role_label }}</span>
                        </td>
                        <td class="text-center">{{ $user->orders_count }}</td>
                        <td class="text-center">
                            @if ($user->isActive())
                                <span class="badge bg-success">Hoạt động</span>
                            @else
                                <span class="badge bg-danger">Đã khóa</span>
                            @endif
                        </td>
                        <td class="text-nowrap">{{ $user->created_at?->format('d/m/Y') }}</td>
                        <td class="text-center text-nowrap">
                            <a href="{{ route('admin.users.show', $user) }}" class="btn btn-sm btn-outline-secondary py-0" title="Xem"><i class="bi bi-eye"></i></a>
                            <a href="{{ route('admin.users.edit', $user) }}" class="btn btn-sm btn-outline-dark py-0" title="Sửa"><i class="bi bi-pencil"></i></a>
                            @unless ($user->isAdmin())
                                @include('admin.users._toggle-button', ['user' => $user, 'small' => true])
                            @endunless
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="8" class="text-center py-4 text-secondary">Không tìm thấy tài khoản nào.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <div class="mt-3">
        {{ $users->links() }}
    </div>
@endsection
