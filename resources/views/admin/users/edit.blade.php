@extends('layouts.admin')

@section('title', 'Sửa Tài khoản')

@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.users.index') }}" class="text-secondary text-decoration-none">Tài khoản</a></li>
    <li class="breadcrumb-item active">Sửa</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center mb-3 pb-2">
        <h5 class="fw-bold mb-0">Sửa tài khoản: {{ $user->name }}</h5>
        <a href="{{ route('admin.users.show', $user) }}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left"></i> Quay lại</a>
    </div>

    @if ($user->isAdmin())
        <x-alert type="info">Đây là tài khoản Quản trị viên nên không thể đổi vai trò.</x-alert>
    @endif

    <form action="{{ route('admin.users.update', $user) }}" method="POST" style="max-width: 760px;">
        @csrf
        @method('PUT')
        @include('admin.users._form')

        <div class="d-flex gap-2">
            <button type="submit" class="btn btn-rose"><i class="bi bi-check-lg"></i> Cập nhật</button>
            <a href="{{ route('admin.users.show', $user) }}" class="btn btn-outline-secondary">Hủy</a>
        </div>
    </form>
@endsection
