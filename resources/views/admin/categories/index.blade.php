@extends('layouts.admin')

@section('title', 'Quản lý Danh mục')

@section('breadcrumb')
    <li class="breadcrumb-item active">Danh mục</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <div>
            <h5 class="fw-bold mb-1">Quản lý danh mục</h5>
            <p class="text-secondary small mb-0">Tổng cộng {{ $categories->total() }} danh mục.</p>
        </div>
        <a href="{{ route('admin.categories.create') }}" class="btn btn-sm btn-rose">
            <i class="bi bi-plus-lg"></i> Thêm danh mục
        </a>
    </div>

    {{-- Form tìm kiếm + lọc (method GET để giữ tham số trên URL) --}}
    <form method="GET" action="{{ route('admin.categories.index') }}" class="row g-2 mb-3">
        <div class="col-12 col-md-5">
            <input type="text" name="search" class="form-control form-control-sm"
                   placeholder="Tìm theo tên danh mục..." value="{{ $search }}">
        </div>
        <div class="col-6 col-md-3">
            <select name="status" class="form-select form-select-sm">
                <option value="">-- Tất cả trạng thái --</option>
                <option value="active" @selected($status === 'active')>Hoạt động</option>
                <option value="inactive" @selected($status === 'inactive')>Ẩn</option>
            </select>
        </div>
        <div class="col-6 col-md-4 d-flex gap-2">
            <button class="btn btn-sm btn-dark" type="submit"><i class="bi bi-search"></i> Tìm</button>
            @if ($search || $status)
                <a href="{{ route('admin.categories.index') }}" class="btn btn-sm btn-outline-secondary">Xóa lọc</a>
            @endif
        </div>
    </form>

    <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th class="text-center">#</th>
                    <th>Tên danh mục</th>
                    <th>Slug</th>
                    <th class="text-center">Trạng thái</th>
                    <th class="text-center">Số sản phẩm</th>
                    <th>Ngày tạo</th>
                    <th class="text-center">Thao tác</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($categories as $index => $category)
                    <tr>
                        <td class="text-center">{{ $categories->firstItem() + $index }}</td>
                        <td class="fw-medium">{{ $category->name }}</td>
                        <td><small class="text-secondary">{{ $category->slug }}</small></td>
                        <td class="text-center">
                            @if ($category->status === 'active')
                                <span class="badge bg-success">Hoạt động</span>
                            @else
                                <span class="badge bg-secondary">Ẩn</span>
                            @endif
                        </td>
                        <td class="text-center">
                            <a href="{{ route('admin.products.index', ['category_id' => $category->id]) }}" class="text-decoration-none">
                                {{ $category->products_count }}
                            </a>
                        </td>
                        <td>{{ $category->created_at?->format('d/m/Y') }}</td>
                        <td class="text-center text-nowrap">
                            <a href="{{ route('admin.categories.edit', $category) }}" class="btn btn-sm btn-outline-dark py-0">
                                <i class="bi bi-pencil"></i> Sửa
                            </a>
                            <form action="{{ route('admin.categories.destroy', $category) }}" method="POST" class="d-inline"
                                  onsubmit="return confirm('Bạn có chắc muốn xóa danh mục “{{ $category->name }}”?')">
                                @csrf
                                @method('DELETE')
                                <button class="btn btn-sm btn-outline-danger py-0"><i class="bi bi-trash"></i> Xóa</button>
                            </form>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="7" class="text-center py-4 text-secondary">Không tìm thấy danh mục nào.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <div class="mt-3">
        {{ $categories->links() }}
    </div>
@endsection
