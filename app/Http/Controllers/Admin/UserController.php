<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    // Admin chỉ được tạo / gán 2 role này (không tạo thêm Admin từ giao diện)
    private const MANAGEABLE_ROLES = ['staff', 'customer'];

    // Danh sách tài khoản + tìm kiếm + lọc role/trạng thái + phân trang
    public function index(Request $request)
    {
        $filters = $request->only(['search', 'role', 'status']);

        $users = User::withCount('orders')
            ->when($filters['search'] ?? null, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('username', 'like', "%{$search}%")
                      ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->when($filters['role'] ?? null, fn ($query, $role) => $query->where('role', $role))
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        // Đếm số tài khoản theo từng role để hiển thị trên tab
        $roleCounts = User::selectRaw('role, COUNT(*) as total')->groupBy('role')->pluck('total', 'role');

        return view('admin.users.index', compact('users', 'filters', 'roleCounts'));
    }

    // Form tạo tài khoản (mặc định tạo Nhân viên - Staff)
    public function create()
    {
        return view('admin.users.create');
    }

    // Lưu tài khoản mới
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'username' => 'required|string|max:100|alpha_dash|unique:users,username',
            'email'    => 'required|email|max:255|unique:users,email',
            'phone'    => ['nullable', 'regex:/^(0|\+84)[0-9]{9,10}$/'],
            'role'     => ['required', Rule::in(self::MANAGEABLE_ROLES)],
            'password' => 'required|string|min:6|confirmed', // confirmed: phải khớp với ô password_confirmation
        ], $this->messages());

        $data['status'] = 'active';
        // Không cần Hash::make() vì Model User đã khai báo casts 'password' => 'hashed'
        User::create($data);

        return redirect()->route('admin.users.index')
            ->with('success', 'Tạo tài khoản ' . User::ROLES[$data['role']] . ' "' . $data['name'] . '" thành công!');
    }

    // Xem chi tiết tài khoản + lịch sử đơn hàng
    public function show(User $user)
    {
        $orders = $user->orders()->latest()->paginate(5);
        $totalSpent = $user->orders()->where('status', 'completed')->sum('total_amount');

        return view('admin.users.show', compact('user', 'orders', 'totalSpent'));
    }

    // Form sửa tài khoản
    public function edit(User $user)
    {
        return view('admin.users.edit', compact('user'));
    }

    // Cập nhật tài khoản
    public function update(Request $request, User $user)
    {
        $rules = [
            'name'     => 'required|string|max:255',
            'username' => ['required', 'string', 'max:100', 'alpha_dash', Rule::unique('users', 'username')->ignore($user->id)],
            'email'    => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone'    => ['nullable', 'regex:/^(0|\+84)[0-9]{9,10}$/'],
            'password' => 'nullable|string|min:6|confirmed', // bỏ trống = giữ mật khẩu cũ
        ];
        // Không cho đổi role của tài khoản Admin (kể cả chính mình)
        if (!$user->isAdmin()) {
            $rules['role'] = ['required', Rule::in(self::MANAGEABLE_ROLES)];
        }

        $data = $request->validate($rules, $this->messages());

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->update($data);

        return redirect()->route('admin.users.show', $user)
            ->with('success', 'Cập nhật tài khoản thành công!');
    }

    // Xóa tài khoản
    public function destroy(User $user)
    {
        if ($user->id === auth()->id() || $user->isAdmin()) {
            return back()->with('error', 'Không thể xóa tài khoản Admin.');
        }
        if ($user->orders()->exists() || $user->importReceipts()->exists()) {
            return back()->with('error', 'Tài khoản đã có đơn hàng/phiếu nhập nên không thể xóa. Hãy dùng chức năng "Khóa".');
        }

        $user->delete();

        return redirect()->route('admin.users.index')
            ->with('success', 'Đã xóa tài khoản "' . $user->name . '".');
    }

    // Khóa / mở khóa tài khoản (status: active <-> blocked)
    public function toggleStatus(User $user)
    {
        if ($user->id === auth()->id() || $user->isAdmin()) {
            return back()->with('error', 'Không thể khóa tài khoản Admin.');
        }

        $user->status = $user->status === 'active' ? 'blocked' : 'active';
        $user->save();

        // Middleware CheckRole sẽ tự đăng xuất tài khoản bị khóa ở lần truy cập tiếp theo
        $message = $user->status === 'blocked'
            ? 'Đã khóa tài khoản "' . $user->name . '".'
            : 'Đã mở khóa tài khoản "' . $user->name . '".';

        return back()->with('success', $message);
    }

    // Thông báo lỗi tiếng Việt dùng chung
    private function messages(): array
    {
        return [
            'name.required'      => 'Họ tên không được để trống.',
            'username.required'  => 'Tên đăng nhập không được để trống.',
            'username.alpha_dash'=> 'Tên đăng nhập chỉ gồm chữ, số, dấu gạch ngang/gạch dưới.',
            'username.unique'    => 'Tên đăng nhập đã tồn tại.',
            'email.required'     => 'Email không được để trống.',
            'email.email'        => 'Email không hợp lệ.',
            'email.unique'       => 'Email đã được sử dụng.',
            'phone.regex'        => 'Số điện thoại không hợp lệ (vd: 0912345678).',
            'role.required'      => 'Vui lòng chọn vai trò.',
            'role.in'            => 'Vai trò không hợp lệ.',
            'password.required'  => 'Vui lòng nhập mật khẩu.',
            'password.min'       => 'Mật khẩu tối thiểu 6 ký tự.',
            'password.confirmed' => 'Xác nhận mật khẩu không khớp.',
        ];
    }
}
