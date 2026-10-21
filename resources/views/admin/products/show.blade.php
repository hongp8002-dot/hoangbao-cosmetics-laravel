@extends('layouts.admin')

@section('title', $product->name)

@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.products.index') }}" class="text-secondary text-decoration-none">Sản phẩm</a></li>
    <li class="breadcrumb-item active">Chi tiết #{{ $product->id }}</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <h5 class="fw-bold mb-0">Chi tiết sản phẩm</h5>
        <div class="d-flex gap-2">
            <a href="{{ route('admin.products.edit', $product) }}" class="btn btn-sm btn-rose"><i class="bi bi-pencil"></i> Sửa</a>
            <form action="{{ route('admin.products.destroy', $product) }}" method="POST"
                  onsubmit="return confirm('Bạn có chắc muốn xóa sản phẩm này?')">
                @csrf
                @method('DELETE')
                <button class="btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i> Xóa</button>
            </form>
            <a href="{{ route('admin.products.index') }}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left"></i> Danh sách</a>
        </div>
    </div>

    <div class="row g-4">
        <div class="col-12 col-md-4 text-center">
            <img src="{{ $product->thumbnail_url }}" alt="{{ $product->name }}" class="thumb-lg bg-white"
                 onerror="this.onerror=null;this.src='{{ \App\Models\Product::PLACEHOLDER_IMAGE }}'">
        </div>
        <div class="col-12 col-md-8">
            <h4 class="fw-bold">{{ $product->name }}</h4>
            <div class="mb-3">
                @if ($product->status === 'active')
                    <span class="badge bg-success">Đang bán</span>
                @else
                    <span class="badge bg-secondary">Ẩn</span>
                @endif
                @if ($product->stock <= 0)
                    <span class="badge bg-danger">Hết hàng</span>
                @elseif ($product->isLowStock())
                    <span class="badge bg-warning text-dark">Sắp hết hàng</span>
                @endif
            </div>

            <div class="d-flex align-items-baseline gap-2 mb-3">
                <span class="fs-4 fw-bold text-danger">{{ number_format($product->price) }} đ</span>
                @if ($product->discount_percent > 0)
                    <span class="text-secondary text-decoration-line-through">{{ number_format($product->original_price) }} đ</span>
                    <span class="badge bg-danger">-{{ $product->discount_percent }}%</span>
                @endif
            </div>

            <table class="table table-bordered mb-3">
                <tbody>
                    <tr><th class="table-light" style="width: 180px;">Danh mục</th><td>{{ $product->category?->name ?? '—' }}</td></tr>
                    <tr><th class="table-light">Thương hiệu</th><td>{{ $product->brand?->name ?? '—' }}</td></tr>
                    <tr><th class="table-light">Slug</th><td><small class="text-secondary">{{ $product->slug }}</small></td></tr>
                    <tr><th class="table-light">Tồn kho</th><td>{{ $product->stock }}</td></tr>
                    <tr><th class="table-light">Đã bán</th><td>{{ (int) $product->total_sold }} sản phẩm ({{ $product->order_details_count }} lượt đặt)</td></tr>
                    <tr><th class="table-light">Ngày tạo</th><td>{{ $product->created_at?->format('d/m/Y H:i') }}</td></tr>
                    <tr><th class="table-light">Cập nhật</th><td>{{ $product->updated_at?->format('d/m/Y H:i') }}</td></tr>
                </tbody>
            </table>

            <h6 class="fw-bold">Mô tả</h6>
            <div class="border p-3 bg-light small" style="white-space: pre-line;">{{ $product->description ?: 'Chưa có mô tả.' }}</div>
        </div>
    </div>
@endsection
