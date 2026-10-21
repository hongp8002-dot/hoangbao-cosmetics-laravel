@extends('layouts.admin')

@section('title', 'Tạo Tài khoản')

@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.users.index') }}" class="text-secondary text-decoration-none">Tài khoản</a></li>
    <li class="breadcrumb-item active">Tạo mới</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center mb-3 pb-2">
        <h5 class="fw-bold mb-0">Tạo tài khoản mới</h5>
        <a href="{{ route('admin.users.index') }}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left"></i> Quay lại</a>
    </div>

    <form action="{{ route('admin.users.store') }}" method="POST" style="max-width: 760px;">
        @csrf
        @include('admin.users._form', ['user' => null])

        <div class="d-flex gap-2">
            <button type="submit" class="btn btn-rose"><i class="bi bi-check-lg"></i> Tạo tài khoản</button>
            <a href="{{ route('admin.users.index') }}" class="btn btn-outline-secondary">Hủy</a>
        </div>
    </form>
@endsection
