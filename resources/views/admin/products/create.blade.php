@extends('layouts.admin')

@section('title', 'Thêm Sản phẩm')

@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.products.index') }}" class="text-secondary text-decoration-none">Sản phẩm</a></li>
    <li class="breadcrumb-item active">Thêm mới</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center mb-3 pb-2">
        <h5 class="fw-bold mb-0">Thêm sản phẩm mới</h5>
        <a href="{{ route('admin.products.index') }}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left"></i> Quay lại</a>
    </div>

    @if ($errors->any())
        <x-alert type="danger">Vui lòng kiểm tra lại các trường bị lỗi bên dưới.</x-alert>
    @endif

    <form action="{{ route('admin.products.store') }}" method="POST" enctype="multipart/form-data">
        @csrf
        @include('admin.products._form', ['product' => null])

        <div class="d-flex gap-2 border-top pt-3">
            <button type="submit" class="btn btn-rose"><i class="bi bi-check-lg"></i> Thêm sản phẩm</button>
            <a href="{{ route('admin.products.index') }}" class="btn btn-outline-secondary">Hủy</a>
        </div>
    </form>
@endsection
