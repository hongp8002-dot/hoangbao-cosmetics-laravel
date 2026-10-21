@if ($paginator->hasPages())
@php
    $current  = $paginator->currentPage();
    $last     = $paginator->lastPage();
    $window   = 2; // số trang hiện trước/sau trang hiện tại

    // Tính dải trang hiện ra quanh current
    $rangeStart = max(2, $current - $window);
    $rangeEnd   = min($last - 1, $current + $window);

    // Kiểm tra có cần dấu ... bên trái / bên phải không
    $showLeftDots  = $rangeStart > 2;
    $showRightDots = $rangeEnd < $last - 1;
@endphp

<nav aria-label="Phân trang">
    <ul class="pagination justify-content-center flex-wrap mb-0">

        {{-- Nút « Trước --}}
        @if ($paginator->onFirstPage())
            <li class="page-item disabled">
                <span class="page-link"><i class="bi bi-chevron-left"></i></span>
            </li>
        @else
            <li class="page-item">
                <a class="page-link" href="{{ $paginator->previousPageUrl() }}" rel="prev" aria-label="Trang trước">
                    <i class="bi bi-chevron-left"></i>
                </a>
            </li>
        @endif

        {{-- Trang 1 luôn hiện --}}
        <li class="page-item {{ $current == 1 ? 'active' : '' }}">
            <a class="page-link" href="{{ $paginator->url(1) }}">1</a>
        </li>

        {{-- Dấu ... bên trái --}}
        @if ($showLeftDots)
            <li class="page-item disabled">
                <span class="page-link px-2">…</span>
            </li>
        @endif

        {{-- Dải trang giữa --}}
        @if ($last > 1)
            @for ($i = $rangeStart; $i <= $rangeEnd; $i++)
                <li class="page-item {{ $current == $i ? 'active' : '' }}">
                    <a class="page-link" href="{{ $paginator->url($i) }}">{{ $i }}</a>
                </li>
            @endfor
        @endif

        {{-- Dấu ... bên phải --}}
        @if ($showRightDots)
            <li class="page-item disabled">
                <span class="page-link px-2">…</span>
            </li>
        @endif

        {{-- Trang cuối luôn hiện (nếu > 1) --}}
        @if ($last > 1)
            <li class="page-item {{ $current == $last ? 'active' : '' }}">
                <a class="page-link" href="{{ $paginator->url($last) }}">{{ $last }}</a>
            </li>
        @endif

        {{-- Nút Tiếp » --}}
        @if ($paginator->hasMorePages())
            <li class="page-item">
                <a class="page-link" href="{{ $paginator->nextPageUrl() }}" rel="next" aria-label="Trang sau">
                    <i class="bi bi-chevron-right"></i>
                </a>
            </li>
        @else
            <li class="page-item disabled">
                <span class="page-link"><i class="bi bi-chevron-right"></i></span>
            </li>
        @endif

    </ul>
</nav>
@endif
