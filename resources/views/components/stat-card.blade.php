{{--
    Component <x-stat-card> - ô thống kê trên Dashboard
    Cách dùng:
        <x-stat-card label="Sản phẩm" :value="127" icon="bi-box-seam" color="primary">
            120 còn hàng
        </x-stat-card>
--}}
@props(['label', 'value', 'icon' => 'bi-bar-chart', 'color' => 'secondary'])

<div class="stat-card p-3">
    <div class="d-flex justify-content-between align-items-start mb-2">
        <span class="stat-label text-secondary fw-semibold text-uppercase">{{ $label }}</span>
        <i class="bi {{ $icon }} stat-icon text-{{ $color }}"></i>
    </div>
    <div class="fs-4 fw-bold mb-1 text-{{ $color === 'danger' ? 'danger' : 'dark' }}">{{ $value }}</div>
    <div class="small text-secondary">{{ $slot }}</div>
</div>
