{{-- Partial form tài khoản dùng chung create & edit. Biến: $user (null khi tạo mới) --}}
<div class="row">
    <div class="col-md-6">
        <x-input name="name" label="Họ tên" required :value="$user->name ?? ''" placeholder="Nguyễn Văn A" />
    </div>
    <div class="col-md-6">
        <x-input name="username" label="Tên đăng nhập" required :value="$user->username ?? ''" placeholder="nhanvien01" />
    </div>
    <div class="col-md-6">
        <x-input name="email" label="Email" type="email" required :value="$user->email ?? ''" placeholder="nhanvien@hoangbaocosmetics.vn" />
    </div>
    <div class="col-md-6">
        <x-input name="phone" label="Số điện thoại" :value="$user->phone ?? ''" placeholder="0912345678" />
    </div>

    @if (!isset($user) || !$user->isAdmin())
        <div class="col-md-6 mb-3">
            <label for="role" class="form-label">Vai trò <span class="text-danger">*</span></label>
            <select name="role" id="role" class="form-select @error('role') is-invalid @enderror">
                <option value="staff" @selected(old('role', $user->role ?? 'staff') === 'staff')>Nhân viên (Staff)</option>
                <option value="customer" @selected(old('role', $user->role ?? '') === 'customer')>Khách hàng (Customer)</option>
            </select>
            @error('role')
                <div class="invalid-feedback">{{ $message }}</div>
            @enderror
        </div>
    @endif
</div>

<div class="border-top pt-3 mt-1">
    <div class="small text-secondary mb-2">
        {{ isset($user) ? 'Đổi mật khẩu (bỏ trống nếu giữ nguyên)' : 'Mật khẩu đăng nhập' }}
    </div>
    <div class="row">
        <div class="col-md-6">
            <x-input name="password" label="Mật khẩu" type="password" :required="!isset($user)" autocomplete="new-password" />
        </div>
        <div class="col-md-6">
            <x-input name="password_confirmation" label="Nhập lại mật khẩu" type="password" :required="!isset($user)" autocomplete="new-password" />
        </div>
    </div>
</div>
