{{-- TODO: Đức - Sidebar Staff --}}
<div class="bg-secondary text-white" style="min-width: 220px; min-height: 100vh;">
    <div class="p-3 border-bottom">
        <strong>Staff Panel</strong>
    </div>
    <ul class="list-unstyled p-3">
        <li><a href="{{ route('staff.dashboard') }}" class="text-white text-decoration-none">Dashboard</a></li>
        <li class="mt-2"><a href="{{ route('staff.orders.index') }}" class="text-white text-decoration-none">Đơn hàng</a></li>
        <li class="mt-2"><a href="{{ route('staff.import_receipts.index') }}" class="text-white text-decoration-none">Phiếu nhập kho</a></li>
    </ul>
    <div class="p-3">
        <form action="{{ route('logout') }}" method="POST">
            @csrf
            <button class="btn btn-sm btn-outline-light">Đăng xuất</button>
        </form>
    </div>
</div>
