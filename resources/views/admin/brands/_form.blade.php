{{-- Partial form dùng chung cho create & edit thương hiệu. Biến: $brand (null khi thêm mới) --}}
<x-input name="name" label="Tên thương hiệu" required
         :value="$brand->name ?? ''" placeholder="Ví dụ: CeraVe, 3CE, Cocoon..." />

@if (!empty($brand?->logo))
    <div class="mb-2">
        <div class="form-label">Logo hiện tại</div>
        <img src="{{ $brand->logo }}" alt="{{ $brand->name }}" class="thumb-sm bg-white" style="width: 80px; height: 80px; object-fit: contain;">
    </div>
@endif

<x-input name="logo" label="Upload logo mới" type="file" accept="image/*"
         help="Chấp nhận jpg, jpeg, png, webp - tối đa 2MB. Bỏ trống nếu không đổi." />

<x-input name="logo_url" label="Hoặc nhập đường dẫn logo"
         :value="$brand->logo_url ?? ''" placeholder="https://... hoặc logo-img/cerave/cerave.jpg"
         help="Dùng khi logo đang lưu trên Cloudinary. Nếu có upload file thì file upload được ưu tiên." />
