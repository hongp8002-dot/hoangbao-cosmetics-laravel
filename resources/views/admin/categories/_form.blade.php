{{--
    Partial form dùng chung cho create & edit danh mục.
    Biến: $category (null khi thêm mới)
--}}
<x-input name="name" label="Tên danh mục" required
         :value="$category->name ?? ''" placeholder="Ví dụ: Son môi, Kem chống nắng..." />

<div class="mb-3">
    <label for="status" class="form-label">Trạng thái <span class="text-danger">*</span></label>
    <select name="status" id="status" class="form-select @error('status') is-invalid @enderror">
        <option value="active" @selected(old('status', $category->status ?? 'active') === 'active')>Hoạt động</option>
        <option value="inactive" @selected(old('status', $category->status ?? '') === 'inactive')>Ẩn</option>
    </select>
    @error('status')
        <div class="invalid-feedback">{{ $message }}</div>
    @enderror
</div>
