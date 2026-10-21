<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Admin') - Hoàng Bảo Cosmetics</title>

    {{-- Font + Bootstrap 5.3 + Bootstrap Icons (CDN) --}}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">

    {{-- CSS riêng cho admin: public/css/admin.css --}}
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
    @stack('styles')
</head>
<body class="admin-body d-flex flex-column">

    {{-- HEADER TRÊN CÙNG --}}
    @include('layouts.partials.admin-header')

    <div class="container-fluid px-3 px-lg-4 py-3 flex-grow-1">

        {{-- BREADCRUMB: mỗi trang tự khai báo @section('breadcrumb') --}}
        <div class="d-flex justify-content-between align-items-center mb-3">
            <nav aria-label="breadcrumb" class="small">
                <ol class="breadcrumb mb-0">
                    <li class="breadcrumb-item"><a href="{{ route('admin.dashboard') }}" class="text-secondary text-decoration-none">Quản trị</a></li>
                    @yield('breadcrumb')
                </ol>
            </nav>
            <div class="small text-secondary d-none d-md-block">
                <i class="bi bi-calendar3 me-1"></i>{{ now()->format('d/m/Y') }}
            </div>
        </div>

        <div class="row g-3">
            {{-- CỘT TRÁI: SIDEBAR --}}
            <div class="col-12 col-md-3 col-xl-2">
                @include('layouts.partials.admin-sidebar')
            </div>

            {{-- CỘT PHẢI: NỘI DUNG --}}
            <div class="col-12 col-md-9 col-xl-10">
                <div class="admin-panel p-3 p-md-4">
                    {{-- Thông báo flash (success / error) dùng component <x-alert> --}}
                    @if (session('success'))
                        <x-alert type="success">{{ session('success') }}</x-alert>
                    @endif
                    @if (session('error'))
                        <x-alert type="danger">{{ session('error') }}</x-alert>
                    @endif

                    @yield('content')
                </div>
            </div>
        </div>
    </div>

    <footer class="text-center text-secondary small py-3 border-top bg-white">
        &copy; {{ date('Y') }} Hoàng Bảo Cosmetics &middot; Kênh quản trị
    </footer>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    @stack('scripts')
</body>
</html>
