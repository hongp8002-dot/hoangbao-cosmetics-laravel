{{-- TODO: Phúc - Sidebar Admin --}}
<div class="bg-dark text-white" style="min-width: 220px; min-height: 100vh;">
    <div class="p-3 border-bottom">
        <strong>Admin Panel</strong>
    </div>
    <ul class="list-unstyled p-3">
        <li><a href="{{ route('admin.dashboard') }}" class="text-white text-decoration-none">Dashboard</a></li>
        <li class="mt-2"><a href="{{ route('admin.categories.index') }}" class="text-white text-decoration-none">Danh mục</a></li>
        <li class="mt-2"><a href="{{ route('admin.brands.index') }}" class="text-white text-decoration-none">Thương hiệu</a></li>
        <li class="mt-2"><a href="{{ route('admin.products.index') }}" class="text-white text-decoration-none">Sản phẩm</a></li>
        <li class="mt-2"><a href="{{ route('admin.orders.index') }}" class="text-white text-decoration-none">Đơn hàng</a></li>
        <li class="mt-2"><a href="{{ route('admin.users.index') }}" class="text-white text-decoration-none">Người dùng</a></li>
    </ul>
    <div class="p-3">
        <form action="{{ route('logout') }}" method="POST">
            @csrf
            <button class="btn btn-sm btn-outline-light">Đăng xuất</button>
        </form>
    </div>
</div>
