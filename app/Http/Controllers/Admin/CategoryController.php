<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    // Hiển thị danh sách danh mục
    public function index(Request $request)
    {
        $search = $request->get('search');
        $status = $request->get('status');

        $categories = Category::withCount('products') // đếm số sản phẩm -> $category->products_count (tránh N+1)
            ->when($search, function ($query, $search) {
                return $query->where('name', 'like', "%{$search}%");
            })
            ->when($status, fn ($query, $status) => $query->where('status', $status))
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString(); // giữ ?search=...&status=... khi chuyển trang

        return view('admin.categories.index', compact('categories', 'search', 'status'));
    }

    // Form thêm mới
    public function create()
    {
        return view('admin.categories.create');
    }

    // Lưu danh mục mới vào database
    public function store(Request $request)
    {
        $request->validate([
            'name'   => 'required|string|max:255|unique:categories,name',
            'status' => 'required|in:active,inactive',
        ], [
            'name.required' => 'Tên danh mục không được để trống.',
            'name.unique'   => 'Tên danh mục đã tồn tại.',
            'status.required' => 'Vui lòng chọn trạng thái.',
        ]);

        Category::create([
            'name'   => $request->name,
            'slug'   => Str::slug($request->name),
            'status' => $request->status,
        ]);

        return redirect()->route('admin.categories.index')
            ->with('success', 'Thêm danh mục thành công!');
    }

    // Form chỉnh sửa
    public function edit(Category $category)
    {
        return view('admin.categories.edit', compact('category'));
    }

    // Cập nhật danh mục
    public function update(Request $request, Category $category)
    {
        $request->validate([
            'name'   => 'required|string|max:255|unique:categories,name,' . $category->id,
            'status' => 'required|in:active,inactive',
        ], [
            'name.required' => 'Tên danh mục không được để trống.',
            'name.unique'   => 'Tên danh mục đã tồn tại.',
            'status.required' => 'Vui lòng chọn trạng thái.',
        ]);

        $category->update([
            'name'   => $request->name,
            'slug'   => Str::slug($request->name),
            'status' => $request->status,
        ]);

        return redirect()->route('admin.categories.index')
            ->with('success', 'Cập nhật danh mục thành công!');
    }

    // Xóa danh mục
    public function destroy(Category $category)
    {
        // Kiểm tra nếu có sản phẩm thì không cho xóa
        if ($category->products()->count() > 0) {
            return redirect()->route('admin.categories.index')
                ->with('error', 'Không thể xóa danh mục đang có sản phẩm!');
        }

        $category->delete();

        return redirect()->route('admin.categories.index')
            ->with('success', 'Xóa danh mục thành công!');
    }
}
