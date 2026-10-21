{{-- HEADER ADMIN: logo, link xem website, thông tin tài khoản, đăng xuất --}}
<header class="admin-header sticky-top py-3 px-3 px-lg-4">
    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
        <div class="d-flex align-items-center gap-2">
            {{-- Nút mở menu trên điện thoại --}}
            <button class="btn btn-sm btn-outline-secondary d-md-none" type="button"
                    data-bs-toggle="collapse" data-bs-target="#adminSidebar" aria-label="Mở menu">
                <i class="bi bi-list"></i>
            </button>
            <a href="{{ route('admin.dashboard') }}" class="admin-brand fw-bold text-dark fs-5 text-uppercase text-decoration-none">
                Hoàng Bảo <span class="text-rose">Admin</span>
            </a>
        </div>

        <div class="d-flex align-items-center gap-3">
            {{-- Link xem website: nhẹ hơn, không dùng button --}}
            <a href="{{ route('home') }}" target="_blank"
               class="text-secondary text-decoration-none small d-flex align-items-center gap-1">
                <i class="bi bi-box-arrow-up-right"></i>
                <span class="d-none d-md-inline">Xem website</span>
            </a>

            <div class="vr"></div>

            {{-- Avatar tròn + tên + role --}}
            <div class="d-flex align-items-center gap-2">
                <div class="admin-avatar-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0">
                    {{ mb_strtoupper(mb_substr(auth()->user()->name, 0, 1)) }}
                </div>
                <div class="d-none d-sm-block lh-sm">
                    <div class="fw-semibold" style="font-size:13px;">
                        {{ auth()->user()->name }}
                    </div>
                    <div class="text-secondary" style="font-size:11px;">
                        {{ auth()->user()->role_label }}
                    </div>
                </div>
            </div>

            <form action="{{ route('logout') }}" method="POST" class="m-0">
                @csrf
                <button type="submit" class="btn btn-sm d-flex align-items-center gap-1" style="color: var(--hb-rose); border: 1px solid var(--hb-rose);" title="Đăng xuất">
                    <i class="bi bi-box-arrow-right"></i>
                    <span class="d-none d-lg-inline">Đăng xuất</span>
                </button>
            </form>
        </div>
    </div>
</header>
