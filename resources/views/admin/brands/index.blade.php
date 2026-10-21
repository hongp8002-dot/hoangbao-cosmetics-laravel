@extends('layouts.admin')

@section('title', 'Quản lý Thương hiệu')

@section('breadcrumb')
    <li class="breadcrumb-item active">Thương hiệu</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <div>
            <h5 class="fw-bold mb-1">Quản lý thương hiệu</h5>
            <p class="text-secondary small mb-0">Tổng cộng {{ $brands->total() }} thương hiệu.</p>
        </div>
        <a href="{{ route('admin.brands.create') }}" class="btn btn-sm btn-rose">
            <i class="bi bi-plus-lg"></i> Thêm thương hiệu
        </a>
    </div>

    <form method="GET" action="{{ route('admin.brands.index') }}" class="row g-2 mb-3">
        <div class="col-12 col-md-5">
            <input type="text" name="search" class="form-control form-control-sm"
                   placeholder="Tìm theo tên thương hiệu..." value="{{ $search }}">
        </div>
        <div class="col-12 col-md-4 d-flex gap-2">
            <button class="btn btn-sm btn-dark" type="submit"><i class="bi bi-search"></i> Tìm</button>
            @if ($search)
                <a href="{{ route('admin.brands.index') }}" class="btn btn-sm btn-outline-secondary">Xóa lọc</a>
            @endif
        </div>
    </form>

    <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th class="text-center">#</th>
                    <th class="text-center">Logo</th>
                    <th>Tên thương hiệu</th>
                    <th>Slug</th>
                    <th class="text-center">Số sản phẩm</th>
                    <th class="text-center">Thao tác</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($brands as $brand)
                    <tr>
                        <td class="text-center">{{ $brands->firstItem() + $loop->index }}</td>
                        <td class="text-center">
                            @if ($brand->logo)
                                <img src="{{ $brand->logo }}" alt="{{ $brand->name }}" class="thumb-sm bg-white" style="object-fit: contain;">
                            @else
                                <span class="text-secondary small">—</span>
                            @endif
                        </td>
                        <td class="fw-medium">{{ $brand->name }}</td>
                        <td><small class="text-secondary">{{ $brand->slug }}</small></td>
                        <td class="text-center">
                            <a href="{{ route('admin.products.index', ['brand_id' => $brand->id]) }}" class="text-decoration-none">
                                {{ $brand->products_count }}
                            </a>
                        </td>
                        <td class="text-center text-nowrap">
                            <a href="{{ route('admin.brands.edit', $brand) }}" class="btn btn-sm btn-outline-dark py-0">
                                <i class="bi bi-pencil"></i> Sửa
                            </a>
                            <form action="{{ route('admin.brands.destroy', $brand) }}" method="POST" class="d-inline"
                                  onsubmit="return confirm('Bạn có chắc muốn xóa thương hiệu “{{ $brand->name }}”?')">
                                @csrf
                                @method('DELETE')
                                <button class="btn btn-sm btn-outline-danger py-0"><i class="bi bi-trash"></i> Xóa</button>
                            </form>
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="6" class="text-center py-4 text-secondary">Không tìm thấy thương hiệu nào.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <div class="mt-3">
        {{ $brands->links() }}
    </div>
@endsection
