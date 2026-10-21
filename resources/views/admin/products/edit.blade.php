@extends('layouts.admin')

@section('title', 'Sửa Sản phẩm')

@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.products.index') }}" class="text-secondary text-decoration-none">Sản phẩm</a></li>
    <li class="breadcrumb-item active">Sửa</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <h5 class="fw-bold mb-0">Sửa sản phẩm #{{ $product->id }}</h5>
        <div class="d-flex gap-2">
            <a href="{{ route('admin.products.show', $product) }}" class="btn btn-sm btn-outline-dark"><i class="bi bi-eye"></i> Xem</a>
            <a href="{{ route('admin.products.index') }}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left"></i> Quay lại</a>
        </div>
    </div>

    @if ($errors->any())
        <x-alert type="danger">Vui lòng kiểm tra lại các trường bị lỗi bên dưới.</x-alert>
    @endif

    {{-- Form HTML chỉ hỗ trợ GET/POST => dùng @method('PUT') để Laravel hiểu đây là request PUT --}}
    <form action="{{ route('admin.products.update', $product) }}" method="POST" enctype="multipart/form-data">
        @csrf
        @method('PUT')
        @include('admin.products._form')

        <div class="d-flex gap-2 border-top pt-3">
            <button type="submit" class="btn btn-rose"><i class="bi bi-check-lg"></i> Cập nhật</button>
            <a href="{{ route('admin.products.index') }}" class="btn btn-outline-secondary">Hủy</a>
        </div>
    </form>
@endsection
