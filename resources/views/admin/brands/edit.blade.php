@extends('layouts.admin')

@section('title', 'Sửa Thương hiệu')

@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.brands.index') }}" class="text-secondary text-decoration-none">Thương hiệu</a></li>
    <li class="breadcrumb-item active">Sửa</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center mb-3 pb-2">
        <h5 class="fw-bold mb-0">Sửa thương hiệu: {{ $brand->name }}</h5>
        <a href="{{ route('admin.brands.index') }}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left"></i> Quay lại</a>
    </div>

    <form action="{{ route('admin.brands.update', $brand) }}" method="POST" enctype="multipart/form-data" style="max-width: 600px;">
        @csrf
        @method('PUT')
        @include('admin.brands._form')

        <div class="d-flex gap-2">
            <button type="submit" class="btn btn-rose"><i class="bi bi-check-lg"></i> Cập nhật</button>
            <a href="{{ route('admin.brands.index') }}" class="btn btn-outline-secondary">Hủy</a>
        </div>
    </form>
@endsection
