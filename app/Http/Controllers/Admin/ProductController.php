<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    // Danh sách sản phẩm + tìm kiếm + lọc + sắp xếp + phân trang
    public function index(Request $request)
    {
        $filters = $request->only(['search', 'category_id', 'brand_id', 'status', 'stock', 'sort']);

        $query = Product::with(['category', 'brand']); // Eager loading: tránh N+1 query

        // Tìm theo tên sản phẩm
        if (!empty($filters['search'])) {
            $query->where('name', 'like', '%' . $filters['search'] . '%');
        }
        // Lọc theo danh mục / thương hiệu / trạng thái
        if (!empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }
        if (!empty($filters['brand_id'])) {
            $query->where('brand_id', $filters['brand_id']);
        }
        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        // Lọc theo tồn kho
        if (($filters['stock'] ?? null) === 'low') {
            $query->where('stock', '<', 5); // sắp hết + hết hàng
        } elseif (($filters['stock'] ?? null) === 'out') {
            $query->where('stock', '<=', 0);
        } elseif (($filters['stock'] ?? null) === 'in') {
            $query->where('stock', '>', 0);
        }

        // Sắp xếp
        match ($filters['sort'] ?? 'newest') {
            'price_asc'  => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            'name_asc'   => $query->orderBy('name'),
            'stock_asc'  => $query->orderBy('stock'),
            default      => $query->latest('id'),
        };

        $products = $query->paginate(10)->withQueryString();

        $categories = Category::orderBy('name')->get(['id', 'name']);
        $brands = Brand::orderBy('name')->get(['id', 'name']);

        return view('admin.products.index', compact('products', 'categories', 'brands', 'filters'));
    }

    // Form thêm mới
    public function create()
    {
        $categories = Category::orderBy('name')->get(['id', 'name', 'status']);
        $brands = Brand::orderBy('name')->get(['id', 'name']);

        return view('admin.products.create', compact('categories', 'brands'));
    }

    // Lưu sản phẩm mới
    public function store(Request $request)
    {
        $data = $this->validateProduct($request);

        $data['slug'] = $this->makeUniqueSlug($data['name']);
        $data['original_price'] = $data['original_price'] ?? $data['price'];

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $this->uploadImage($request->file('thumbnail'), Product::UPLOAD_DIR);
        } else {
            $data['thumbnail'] = $data['thumbnail_url'] ?? null;
        }
        unset($data['thumbnail_url']);

        // Mass assignment: chỉ các cột khai báo trong $fillable của Model mới được lưu
        $product = Product::create($data);

        return redirect()->route('admin.products.show', $product)
            ->with('success', 'Thêm sản phẩm thành công!');
    }

    // Xem chi tiết sản phẩm
    public function show(Product $product)
    {
        // load() = eager loading sau khi đã có model (Route Model Binding)
        $product->load(['category', 'brand'])
            ->loadCount('orderDetails')
            ->loadSum('orderDetails as total_sold', 'quantity');

        return view('admin.products.show', compact('product'));
    }

    // Form chỉnh sửa
    public function edit(Product $product)
    {
        $categories = Category::orderBy('name')->get(['id', 'name', 'status']);
        $brands = Brand::orderBy('name')->get(['id', 'name']);

        return view('admin.products.edit', compact('product', 'categories', 'brands'));
    }

    // Cập nhật sản phẩm
    public function update(Request $request, Product $product)
    {
        $data = $this->validateProduct($request);

        // Đổi tên thì tạo lại slug
        if ($data['name'] !== $product->name) {
            $data['slug'] = $this->makeUniqueSlug($data['name'], $product->id);
        }
        $data['original_price'] = $data['original_price'] ?? $data['price'];

        if ($request->hasFile('thumbnail')) {
            $this->deleteUploadedImage($product->thumbnail);
            $data['thumbnail'] = $this->uploadImage($request->file('thumbnail'), Product::UPLOAD_DIR);
        } elseif (!empty($data['thumbnail_url'])) {
            $data['thumbnail'] = $data['thumbnail_url'];
        }
        unset($data['thumbnail_url']);

        $product->update($data);

        return redirect()->route('admin.products.show', $product)
            ->with('success', 'Cập nhật sản phẩm thành công!');
    }

    // Xóa sản phẩm
    public function destroy(Product $product)
    {
        // Sản phẩm đã có trong đơn hàng / phiếu nhập thì không xóa được (khóa ngoại),
        // gợi ý chuyển sang trạng thái "Ẩn" để giữ lịch sử.
        if ($product->orderDetails()->exists() || $product->importReceiptDetails()->exists()) {
            return redirect()->back()
                ->with('error', 'Sản phẩm đã phát sinh đơn hàng/phiếu nhập nên không thể xóa. Hãy chuyển trạng thái sang "Ẩn".');
        }

        $this->deleteUploadedImage($product->thumbnail);
        $product->delete();

        return redirect()->route('admin.products.index')
            ->with('success', 'Xóa sản phẩm thành công!');
    }

    // ================== HÀM PHỤ ==================

    // Validation dùng chung cho store & update (validate ở backend)
    private function validateProduct(Request $request): array
    {
        return $request->validate([
            'name'           => 'required|string|max:255',
            'category_id'    => 'required|exists:categories,id',
            'brand_id'       => 'nullable|exists:brands,id',
            'price'          => 'required|numeric|min:1000',
            'original_price' => 'nullable|numeric|gte:price',
            'stock'          => 'required|integer|min:0',
            'status'         => 'required|in:active,inactive',
            'description'    => 'nullable|string',
            'thumbnail'      => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'thumbnail_url'  => 'nullable|string|max:255',
        ], [
            'name.required'        => 'Tên sản phẩm không được để trống.',
            'name.max'             => 'Tên sản phẩm tối đa 255 ký tự.',
            'category_id.required' => 'Vui lòng chọn danh mục.',
            'category_id.exists'   => 'Danh mục không hợp lệ.',
            'brand_id.exists'      => 'Thương hiệu không hợp lệ.',
            'price.required'       => 'Vui lòng nhập giá bán.',
            'price.numeric'        => 'Giá bán phải là số.',
            'price.min'            => 'Giá bán tối thiểu 1.000 đ.',
            'original_price.numeric' => 'Giá gốc phải là số.',
            'original_price.gte'   => 'Giá gốc phải lớn hơn hoặc bằng giá bán.',
            'stock.required'       => 'Vui lòng nhập số lượng tồn kho.',
            'stock.integer'        => 'Tồn kho phải là số nguyên.',
            'stock.min'            => 'Tồn kho không được âm.',
            'status.required'      => 'Vui lòng chọn trạng thái.',
            'status.in'            => 'Trạng thái không hợp lệ.',
            'thumbnail.image'      => 'File tải lên phải là hình ảnh.',
            'thumbnail.mimes'      => 'Ảnh chỉ chấp nhận jpg, jpeg, png, webp.',
            'thumbnail.max'        => 'Ảnh tối đa 2MB.',
        ]);
    }

    // Tạo slug không trùng: "son-kem-li", nếu trùng thì "son-kem-li-2", "son-kem-li-3"...
    private function makeUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name);
        $slug = $base;
        $i = 2;

        while (Product::where('slug', $slug)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists()) {
            $slug = $base . '-' . $i++;
        }

        return $slug;
    }
}
