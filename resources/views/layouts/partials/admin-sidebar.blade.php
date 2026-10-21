{{--
    SIDEBAR ADMIN
    - request()->routeIs('admin.products.*') : kiểm tra route hiện tại để tô sáng menu đang mở.
    - $sidebarCounts được truyền vào bởi View Composer trong app/Providers/AppServiceProvider.php
--}}
@php
    $menus = [
        ['route' => 'admin.dashboard',        'pattern' => 'admin.dashboard',    'icon' => 'bi-speedometer2', 'label' => 'Tổng quan'],
        ['route' => 'admin.categories.index', 'pattern' => 'admin.categories.*', 'icon' => 'bi-grid',         'label' => 'Danh mục'],
        ['route' => 'admin.brands.index',     'pattern' => 'admin.brands.*',     'icon' => 'bi-award',        'label' => 'Thương hiệu'],
        ['route' => 'admin.products.index',   'pattern' => 'admin.products.*',   'icon' => 'bi-box-seam',     'label' => 'Sản phẩm'],
        ['route' => 'admin.orders.index',     'pattern' => 'admin.orders.*',     'icon' => 'bi-receipt',      'label' => 'Đơn hàng',  'badge' => $sidebarCounts['pending_orders'] ?? 0],
        ['route' => 'admin.users.index',      'pattern' => 'admin.users.*',      'icon' => 'bi-people',       'label' => 'Tài khoản'],
        ['route' => 'admin.contacts.index',   'pattern' => 'admin.contacts.*',   'icon' => 'bi-envelope',     'label' => 'Liên hệ',   'badge' => $sidebarCounts['unread_contacts'] ?? 0],
    ];
@endphp

<div class="admin-sidebar-wrap collapse d-md-block" id="adminSidebar">
    <div class="admin-panel p-3 mb-3 admin-sidebar">
        {{-- Thông tin tài khoản đang đăng nhập --}}
        <div class="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom">
            <div class="admin-avatar-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0">
                {{ mb_strtoupper(mb_substr(auth()->user()->name, 0, 1)) }}
            </div>
            <div class="overflow-hidden">
                <div class="fw-bold text-truncate small">{{ auth()->user()->name }}</div>
                <div class="text-secondary" style="font-size: 11px;">{{ auth()->user()->role_label }}</div>
            </div>
        </div>

        <div class="menu-title fw-bold text-uppercase text-secondary mb-2">Chức năng quản trị</div>
        <nav class="nav flex-column">
            @foreach ($menus as $menu)
                <a href="{{ route($menu['route']) }}"
                   @class(['nav-link', 'active' => request()->routeIs($menu['pattern'])])>
                    <span class="d-flex align-items-center gap-2">
                        <i class="bi {{ $menu['icon'] }}"></i> {{ $menu['label'] }}
                    </span>
                    @if (!empty($menu['badge']))
                        <span class="badge bg-warning text-dark">{{ $menu['badge'] }}</span>
                    @endif
                </a>
            @endforeach
        </nav>
    </div>
</div>
