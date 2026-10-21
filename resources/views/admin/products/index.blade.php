@extends('layouts.admin')

@section('title', 'Quản lý Sản phẩm')

@section('breadcrumb')
    <li class="breadcrumb-item active">Sản phẩm</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <div>
            <h5 class="fw-bold mb-1">Quản lý sản phẩm</h5>
            <p class="text-secondary small mb-0">Tìm thấy {{ $products->total() }} sản phẩm.</p>
        </div>
        <a href="{{ route('admin.products.create') }}" class="btn btn-sm btn-rose">
            <i class="bi bi-plus-lg"></i> Thêm sản phẩm
        </a>
    </div>

    {{-- BỘ LỌC: GET request => tham số nằm trên URL, phân trang giữ lại nhờ withQueryString() --}}
    <form method="GET" action="{{ route('admin.products.index') }}" class="row g-2 mb-3">
        <div class="col-12 col-xl-4">
            <input type="text" name="search" class="form-control form-control-sm"
                   placeholder="Tìm theo tên sản phẩm..." value="{{ $filters['search'] ?? '' }}">
        </div>
        <div class="col-6 col-xl-4">
            <select name="category_id" class="form-select form-select-sm">
                <option value="">-- Danh mục --</option>
                @foreach ($categories as $category)
                    <option value="{{ $category->id }}" @selected(($filters['category_id'] ?? '') == $category->id)>{{ $category->name }}</option>
                @endforeach
            </select>
        </div>
        <div class="col-6 col-xl-4">
            <select name="brand_id" class="form-select form-select-sm">
                <option value="">-- Thương hiệu --</option>
                @foreach ($brands as $brand)
                    <option value="{{ $brand->id }}" @selected(($filters['brand_id'] ?? '') == $brand->id)>{{ $brand->name }}</option>
                @endforeach
            </select>
        </div>
        <div class="col-4 col-xl-3">
            <select name="status" class="form-select form-select-sm">
                <option value="">-- Trạng thái --</option>
                <option value="active" @selected(($filters['status'] ?? '') === 'active')>Đang bán</option>
                <option value="inactive" @selected(($filters['status'] ?? '') === 'inactive')>Ẩn</option>
            </select>
        </div>
        <div class="col-4 col-xl-3">
            <select name="stock" class="form-select form-select-sm">
                <option value="">-- Tồn kho --</option>
                <option value="in" @selected(($filters['stock'] ?? '') === 'in')>Còn hàng</option>
                <option value="low" @selected(($filters['stock'] ?? '') === 'low')>Sắp hết (&lt; 5)</option>
                <option value="out" @selected(($filters['stock'] ?? '') === 'out')>Hết hàng</option>
            </select>
        </div>
        <div class="col-4 col-xl-3">
            <select name="sort" class="form-select form-select-sm">
                <option value="newest" @selected(($filters['sort'] ?? '') === 'newest')>Mới nhất</option>
                <option value="price_asc" @selected(($filters['sort'] ?? '') === 'price_asc')>Giá ↑</option>
                <option value="price_desc" @selected(($filters['sort'] ?? '') === 'price_desc')>Giá ↓</option>
                <option value="name_asc" @selected(($filters['sort'] ?? '') === 'name_asc')>Tên A-Z</option>
                <option value="stock_asc" @selected(($filters['sort'] ?? '') === 'stock_asc')>Tồn kho ↑</option>
            </select>
        </div>
        <div class="col-12 col-xl-3 d-flex gap-2">
            <button class="btn btn-sm btn-dark flex-grow-1" type="submit"><i class="bi bi-funnel"></i> Lọc</button>
            @if (array_filter($filters))
                <a href="{{ route('admin.products.index') }}" class="btn btn-sm btn-outline-secondary">Xóa</a>
            @endif
        </div>
    </form>

    <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th class="text-center">#</th>
                    <th>Sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Thương hiệu</th>
                    <th class="text-end">Giá bán</th>
                    <th class="text-center">Tồn kho</th>
                    <th class="text-center">Trạng thái</th>
                    <th class="text-center">Thao tác</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($products as $product)
                    <tr>
                        <td class="text-center">{{ $products->firstItem() + $loop->index }}</td>
                        <td style="min-width: 260px;">
                            <div class="d-flex align-items-center gap-2">
                                <img src="{{ $product->thumbnail_url }}" alt="" class="thumb-sm flex-shrink-0"
                                     onerror="this.onerror=null;this.src='{{ \App\Models\Product::PLACEHOLDER_IMAGE }}'">
                                <div>
                                    <a href="{{ route('admin.products.show', $product) }}" class="fw-medium text-dark text-decoration-none text-truncate-2">
                                        {{ $product->name }}
                                    </a>
                                    <div class="text-secondary small">ID: {{ $product->id }}</div>
                                </div>
                            </div>
                        </td>
                        <td>{{ $product->category?->name ?? '—' }}</td>
                        <td>{{ $product->brand?->name ?? '—' }}</td>
                        <td class="text-end text-nowrap">
                            <div class="fw-semibold text-danger">{{ number_format($product->price) }} đ</div>
                            @if ($product->discount_percent > 0)
                                <div class="small text-secondary text-decoration-line-through">{{ number_format($product->original_price) }} đ</div>
                            @endif
                        </td>
                        <td class="text-center">
                            <span @class([
                                'badge',
                                'bg-danger' => $product->stock <= 0,
                                'bg-warning text-dark' => $product->isLowStock(),
                                'bg-light text-dark border' => $product->stock >= 5,
                            ])>{{ $product->stock }}</span>
                        </td>
                        <td class="text-center">
                            @if ($product->status === 'active')
                                <span class="badge bg-success">Đang bán</span>
                            @else
                                <span class="badge bg-secondary">Ẩn</span>
                            @endif
                        </td>
                        <td class="text-center text-nowrap">
                            <a href="{{ route('admin.products.show', $product) }}" class="btn btn-sm btn-outline-secondary py-0" title="Xem"><i class="bi bi-eye"></i></a>
                            <a href="{{ route('admin.products.edit', $product) }}" class="btn btn-sm btn-outline-dark py-0" title="Sửa"><i class="bi bi-pencil"></i></a>
                            <form action="{{ route('admin.products.destroy', $product) }}" method="POST" class="d-inline"
                                  onsubmit="return confirm('Bạn có chắc muốn xóa sản phẩm này?')">
                                @csrf
                                @method('DELETE')
                                <button class="btn btn-sm btn-outline-danger py-0" title="Xóa"><i class="bi bi-trash"></i></button>
                            </form>
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="8" class="text-center py-4 text-secondary">Không tìm thấy sản phẩm nào.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <div class="mt-3">
        {{ $products->links() }}
    </div>
@endsection
