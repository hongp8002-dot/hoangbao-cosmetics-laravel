<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BrandController extends Controller
{
    // Danh sách thương hiệu + tìm kiếm + phân trang
    public function index(Request $request)
    {
        $search = $request->get('search');

        $brands = Brand::withCount('products')
            ->when($search, fn ($query, $search) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return view('admin.brands.index', compact('brands', 'search'));
    }

    // Form thêm mới
    public function create()
    {
        return view('admin.brands.create');
    }

    // Lưu thương hiệu mới
    public function store(Request $request)
    {
        $data = $this->validateBrand($request);

        $brand = new Brand();
        $brand->name = $data['name'];
        $brand->slug = Str::slug($data['name']);
        $brand->logo_url = $request->hasFile('logo')
            ? $this->uploadImage($request->file('logo'), 'uploads/brands')
            : ($data['logo_url'] ?? null);
        $brand->save();

        return redirect()->route('admin.brands.index')
            ->with('success', 'Thêm thương hiệu thành công!');
    }

    // Form chỉnh sửa
    public function edit(Brand $brand)
    {
        return view('admin.brands.edit', compact('brand'));
    }

    // Cập nhật thương hiệu
    public function update(Request $request, Brand $brand)
    {
        $data = $this->validateBrand($request, $brand);

        $brand->name = $data['name'];
        $brand->slug = Str::slug($data['name']);

        if ($request->hasFile('logo')) {
            // Có upload logo mới -> xóa logo cũ (nếu là file upload) rồi lưu file mới
            $this->deleteUploadedImage($brand->logo_url);
            $brand->logo_url = $this->uploadImage($request->file('logo'), 'uploads/brands');
        } elseif ($request->filled('logo_url')) {
            $brand->logo_url = $data['logo_url'];
        }

        $brand->save();

        return redirect()->route('admin.brands.index')
            ->with('success', 'Cập nhật thương hiệu thành công!');
    }

    // Xóa thương hiệu
    public function destroy(Brand $brand)
    {
        // Không cho xóa nếu còn sản phẩm thuộc thương hiệu này
        if ($brand->products()->exists()) {
            return redirect()->route('admin.brands.index')
                ->with('error', 'Không thể xóa thương hiệu đang có sản phẩm!');
        }

        $this->deleteUploadedImage($brand->logo_url);
        $brand->delete();

        return redirect()->route('admin.brands.index')
            ->with('success', 'Xóa thương hiệu thành công!');
    }

    // Validation dùng chung cho store & update
    private function validateBrand(Request $request, ?Brand $brand = null): array
    {
        $ignoreId = $brand?->id ?? 'NULL';

        return $request->validate([
            'name'     => "required|string|max:255|unique:brands,name,{$ignoreId}",
            'logo'     => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'logo_url' => 'nullable|string|max:255',
        ], [
            'name.required' => 'Tên thương hiệu không được để trống.',
            'name.unique'   => 'Tên thương hiệu đã tồn tại.',
            'name.max'      => 'Tên thương hiệu tối đa 255 ký tự.',
            'logo.image'    => 'Logo phải là file hình ảnh.',
            'logo.mimes'    => 'Logo chỉ chấp nhận jpg, jpeg, png, webp.',
            'logo.max'      => 'Logo tối đa 2MB.',
        ]);
    }
}
