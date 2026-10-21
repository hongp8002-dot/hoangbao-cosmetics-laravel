{{--
    Component <x-alert> (Lab 7 - Blade Components)
    Cách dùng: <x-alert type="success">Lưu thành công!</x-alert>
    type: success | danger | warning | info
--}}
@props(['type' => 'success'])

@php
    $icons = [
        'success' => 'bi-check-circle',
        'danger'  => 'bi-exclamation-triangle',
        'warning' => 'bi-exclamation-circle',
        'info'    => 'bi-info-circle',
    ];
@endphp

<div {{ $attributes->merge(['class' => "alert alert-{$type} alert-dismissible fade show d-flex align-items-start gap-2 py-2"]) }} role="alert">
    <i class="bi {{ $icons[$type] ?? 'bi-info-circle' }} mt-1"></i>
    <div class="flex-grow-1">{{ $slot }}</div>
    <button type="button" class="btn-close btn-sm" data-bs-dismiss="alert" aria-label="Đóng"></button>
</div>
