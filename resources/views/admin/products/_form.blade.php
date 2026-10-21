{{--
    Partial form dùng chung cho create & edit sản phẩm.
    Biến: $product (null khi thêm mới), $categories, $brands
--}}
<div class="row g-3">
    {{-- CỘT TRÁI: thông tin chính --}}
    <div class="col-12 col-lg-8">
        <x-input name="name" label="Tên sản phẩm" required
                 :value="$product->name ?? ''" placeholder="Ví dụ: Kem dưỡng ẩm Cetaphil Moisturizing Cream 566g" />

        <div class="row">
            <div class="col-md-6 mb-3">
                <label for="category_id" class="form-label">Danh mục <span class="text-danger">*</span></label>
                <select name="category_id" id="category_id" class="form-select @error('category_id') is-invalid @enderror">
                    <option value="">-- Chọn danh mục --</option>
                    @foreach ($categories as $category)
                        <option value="{{ $category->id }}" @selected(old('category_id', $product->category_id ?? '') == $category->id)>
                            {{ $category->name }}{{ $category->status === 'inactive' ? ' (đang ẩn)' : '' }}
                        </option>
                    @endforeach
                </select>
                @error('category_id')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="col-md-6 mb-3">
                <label for="brand_id" class="form-label">Thương hiệu</label>
                <select name="brand_id" id="brand_id" class="form-select @error('brand_id') is-invalid @enderror">
                    <option value="">-- Không có --</option>
                    @foreach ($brands as $brand)
                        <option value="{{ $brand->id }}" @selected(old('brand_id', $product->brand_id ?? '') == $brand->id)>{{ $brand->name }}</option>
                    @endforeach
                </select>
                @error('brand_id')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
        </div>

        <div class="row">
            <div class="col-md-4">
                <x-input name="price" label="Giá bán (VNĐ)" type="number" required min="1000" step="1000"
                         :value="isset($product) ? (int) $product->price : ''" placeholder="250000" />
            </div>
            <div class="col-md-4">
                <x-input name="original_price" label="Giá gốc (VNĐ)" type="number" min="0" step="1000"
                         :value="isset($product) ? (int) $product->original_price : ''" placeholder="300000"
                         help="Bỏ trống = bằng giá bán (không giảm giá)." />
            </div>
            <div class="col-md-4">
                <x-input name="stock" label="Tồn kho" type="number" required min="0"
                         :value="$product->stock ?? 0" />
            </div>
        </div>

        <div class="mb-3">
            <label for="description" class="form-label">Mô tả sản phẩm</label>
            <textarea name="description" id="description" rows="7"
                      class="form-control @error('description') is-invalid @enderror"
                      placeholder="Công dụng, thành phần, hướng dẫn sử dụng...">{{ old('description', $product->description ?? '') }}</textarea>
            @error('description')
                <div class="invalid-feedback">{{ $message }}</div>
            @enderror
        </div>
    </div>

    {{-- CỘT PHẢI: ảnh + trạng thái --}}
    <div class="col-12 col-lg-4">
        <div class="border p-3 bg-light mb-3">
            <div class="form-label">Ảnh đại diện</div>
            <img id="thumb-preview" src="{{ isset($product) ? $product->thumbnail_url : \App\Models\Product::PLACEHOLDER_IMAGE }}"
                 alt="Ảnh sản phẩm" class="thumb-lg d-block mx-auto mb-3 bg-white"
                 onerror="this.onerror=null;this.src='{{ \App\Models\Product::PLACEHOLDER_IMAGE }}'">

            <x-input name="thumbnail" label="Upload ảnh" type="file" accept="image/*"
                     help="jpg, jpeg, png, webp - tối đa 2MB." />

            <x-input name="thumbnail_url" label="Hoặc đường dẫn ảnh" class="form-control-sm"
                     :value="$product->thumbnail ?? ''" placeholder="https://... hoặc đường dẫn Cloudinary"
                     help="Ảnh có sẵn trong DB đang lưu dạng đường dẫn Cloudinary." />
        </div>

        <div class="mb-3">
            <label for="status" class="form-label">Trạng thái <span class="text-danger">*</span></label>
            <select name="status" id="status" class="form-select @error('status') is-invalid @enderror">
                <option value="active" @selected(old('status', $product->status ?? 'active') === 'active')>Đang bán</option>
                <option value="inactive" @selected(old('status', $product->status ?? '') === 'inactive')>Ẩn</option>
            </select>
            @error('status')
                <div class="invalid-feedback">{{ $message }}</div>
            @enderror
        </div>
    </div>
</div>

{{-- JS nhỏ: xem trước ảnh ngay khi chọn file (chỉ dùng JS ở chỗ cần thiết) --}}
@push('scripts')
<script>
    document.getElementById('thumbnail')?.addEventListener('change', function (e) {
        const file = e.target.files[0];
        if (file) {
            document.getElementById('thumb-preview').src = URL.createObjectURL(file);
        }
    });
</script>
@endpush
