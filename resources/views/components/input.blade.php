{{--
    Component <x-input> (Lab 7 - Blade Components)
    Gom label + input + thông báo lỗi @error vào 1 chỗ để không lặp code trong form.

    Cách dùng:
        <x-input name="name" label="Tên sản phẩm" required />
        <x-input name="price" label="Giá bán" type="number" :value="$product->price" />

    - old($name, $value): nếu form vừa bị lỗi validate thì giữ lại giá trị người dùng đã nhập.
    - Các thuộc tính khác (min, step, placeholder...) được truyền thẳng vào thẻ <input>.
--}}
@props([
    'name',
    'label' => null,
    'type' => 'text',
    'value' => '',
    'required' => false,
    'help' => null,
])

<div class="mb-3">
    @if ($label)
        <label for="{{ $name }}" class="form-label">
            {{ $label }} @if ($required)<span class="text-danger">*</span>@endif
        </label>
    @endif

    <input type="{{ $type }}"
           name="{{ $name }}"
           id="{{ $name }}"
           @if ($type !== 'password' && $type !== 'file') value="{{ old($name, $value) }}" @endif
           {{ $attributes->class(['form-control', 'is-invalid' => $errors->has($name)]) }}>

    @if ($help)
        <div class="form-text">{{ $help }}</div>
    @endif

    @error($name)
        <div class="invalid-feedback">{{ $message }}</div>
    @enderror
</div>
