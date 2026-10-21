@extends('layouts.admin')

@section('title', 'Thêm Danh mục')

@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.categories.index') }}" class="text-secondary text-decoration-none">Danh mục</a></li>
    <li class="breadcrumb-item active">Thêm mới</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center mb-3 pb-2">
        <h5 class="fw-bold mb-0">Thêm danh mục mới</h5>
        <a href="{{ route('admin.categories.index') }}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left"></i> Quay lại</a>
    </div>

    <form action="{{ route('admin.categories.store') }}" method="POST" style="max-width: 600px;">
        @csrf
        @include('admin.categories._form', ['category' => null])

        <div class="d-flex gap-2">
            <button type="submit" class="btn btn-rose"><i class="bi bi-check-lg"></i> Thêm danh mục</button>
            <a href="{{ route('admin.categories.index') }}" class="btn btn-outline-secondary">Hủy</a>
        </div>
    </form>
@endsection
