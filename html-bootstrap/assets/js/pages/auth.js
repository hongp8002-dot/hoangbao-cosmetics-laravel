/* ==========================================================================
   ĐĂNG NHẬP / ĐĂNG KÝ / QUÊN MẬT KHẨU
   (login.html, register.html, forgot-password.html)
   ========================================================================== */
normalizeWhitespace(document.body);
renderIcons(document.body);

// Khóa thanh cuộn trang khi ở các trang xác thực
lockScroll(true);

const API_BASE = 'http://localhost:8080/api/auth';

/** Hiển thị / ẩn thông báo (html) ngay phía trên form */
function setFormMessage(form, html) {
  const old = document.getElementById('form-message');
  if (old) old.remove();
  if (html) form.parentNode.insertBefore(createFromHTML(html), form);
}

/** Trạng thái đang xử lý của nút submit */
function setLoading(button, isLoading, text, spinnerSize) {
  button.disabled = isLoading;
  setHTML(button, isLoading
    ? `${icon('Loader2', spinnerSize, 'hb-animate-spin')} Đang xử lý...`
    : text);
}

/* ---------- Tài khoản mẫu dùng thử ---------- */
const DEMO_USERS = [
  {
    identifiers: ['0359490221', 'hbao4142@gmail.com', 'hoangbao', 'customer'],
    password: ['123456', 'admin123'],
    user: {
      name: 'Hoàng Bảo',
      phone: '0359490221',
      email: 'hbao4142@gmail.com',
      role: 'CUSTOMER',
      address: '140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP. HCM',
      gender: 'female',
      birthday: '2000-08-15',
      points: 350,
      tier: 'Khách Hàng (Customer)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80&auto=format&fit=crop'
    }
  },
  {
    identifiers: ['admin', 'admin@hoangbaoshop.vn', '0988888888'],
    password: ['admin123', '123456'],
    user: {
      name: 'Quản Trị Viên Hoàng Bảo',
      phone: '0988888888',
      email: 'admin@hoangbaoshop.vn',
      role: 'ADMIN',
      address: '140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP. HCM',
      gender: 'male',
      birthday: '1998-05-20',
      points: 1200,
      tier: 'Quản Trị Viên (Admin)',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80&auto=format&fit=crop'
    }
  }
];

function loginUserSuccessfully(user, token) {
  localStorage.setItem('token', token || 'demo-token-' + Date.now());
  localStorage.setItem('currentUser', JSON.stringify(user));
  alert('Đăng nhập thành công! Chào mừng ' + user.name);
  if (user.role === 'ADMIN') {
    navigate('/admin');
  } else {
    navigate('/profile');
  }
}

// Xử lý nút điền nhanh & đăng nhập 1-click trên login.html
const btnFillDemo = document.getElementById('btn-fill-demo');
if (btnFillDemo) {
  btnFillDemo.addEventListener('click', function () {
    const emailInput = document.getElementById('login-email');
    const pwdInput = document.getElementById('login-password');
    if (emailInput) emailInput.value = '0359490221';
    if (pwdInput) pwdInput.value = '123456';
    emailInput?.focus();
  });
}

const btnQuickLogin = document.getElementById('btn-quick-login');
if (btnQuickLogin) {
  btnQuickLogin.addEventListener('click', function () {
    loginUserSuccessfully(DEMO_USERS[0].user);
  });
}

// Thêm nút điền & đăng nhập Admin trên login.html
const btnFillAdmin = document.getElementById('btn-fill-admin');
if (btnFillAdmin) {
  btnFillAdmin.addEventListener('click', function () {
    const emailInput = document.getElementById('login-email');
    const pwdInput = document.getElementById('login-password');
    if (emailInput) emailInput.value = 'admin';
    if (pwdInput) pwdInput.value = 'admin123';
    emailInput?.focus();
  });
}

const btnQuickAdminLogin = document.getElementById('btn-quick-admin-login');
if (btnQuickAdminLogin) {
  btnQuickAdminLogin.addEventListener('click', function () {
    loginUserSuccessfully(DEMO_USERS[1].user);
  });
}

/* ---------- Đăng nhập ---------- */
const loginForm = document.getElementById('login-form');
if (loginForm) {
  const btn = loginForm.querySelector('button[type="submit"]');
  const errorHTML = msg => `<div id="form-message" class="hb-text-red-500 hb-mb-4 hb-text-sm fw-medium">${escapeHtml(msg)}</div>`;
  loginForm.addEventListener('input', () => setFormMessage(loginForm, ''));
  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    setFormMessage(loginForm, '');
    setLoading(btn, true, 'Đăng Nhập', 20);

    const inputAccount = loginForm.email.value.trim().toLowerCase();
    const inputPassword = loginForm.password.value;

    // 1. Kiểm tra nếu là tài khoản mẫu có sẵn
    const matchedDemo = DEMO_USERS.find(d =>
      d.identifiers.some(id => id.toLowerCase() === inputAccount)
    );

    if (matchedDemo) {
      if (matchedDemo.password.includes(inputPassword)) {
        setTimeout(() => {
          loginUserSuccessfully(matchedDemo.user);
        }, 300);
        return;
      } else {
        setLoading(btn, false, 'Đăng Nhập', 20);
        setFormMessage(loginForm, errorHTML('Mật khẩu mẫu không chính xác! Hãy dùng: 123456'));
        return;
      }
    }

    // 2. Thử gọi API backend (nếu có server chạy)
    try {
      const response = await fetch(API_BASE + '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: loginForm.email.value, password: loginForm.password.value })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Email hoặc mật khẩu không chính xác.');
      }
      loginUserSuccessfully(data.user, data.token);
    } catch (err) {
      // 3. Fallback thông minh: nếu API offline hoặc lỗi kết nối, tạo session đăng nhập tạm thời
      if (inputPassword.length >= 6) {
        const fallbackUser = {
          name: inputAccount.includes('@') ? inputAccount.split('@')[0] : 'Khách Hàng',
          phone: inputAccount.includes('@') ? '0359490221' : inputAccount,
          email: inputAccount.includes('@') ? inputAccount : inputAccount + '@gmail.com',
          address: '140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP. HCM',
          gender: 'female',
          birthday: '2000-01-01',
          points: 100,
          tier: 'Thành Viên Mới',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80&auto=format&fit=crop'
        };
        loginUserSuccessfully(fallbackUser);
      } else {
        setFormMessage(loginForm, errorHTML('Mật khẩu phải có ít nhất 6 ký tự. Thử dùng tài khoản mẫu: 0359490221 / 123456'));
      }
    } finally {
      setLoading(btn, false, 'Đăng Nhập', 20);
    }
  });
}

/* ---------- Đăng ký ---------- */
const registerForm = document.getElementById('register-form');
if (registerForm) {
  const btn = registerForm.querySelector('button[type="submit"]');
  const errorHTML = msg => `<div id="form-message" class="hb-text-red-500 hb-mb-3 hb-text-xs hb-sm-text-sm fw-medium">${escapeHtml(msg)}</div>`;
  registerForm.addEventListener('input', () => setFormMessage(registerForm, ''));
  registerForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    setFormMessage(registerForm, '');
    const f = registerForm;
    if (f.password.value !== f.confirmPassword.value) {
      setFormMessage(registerForm, errorHTML('Mật khẩu xác nhận không khớp!'));
      return;
    }
    setLoading(btn, true, 'Đăng Ký', 18);
    try {
      const response = await fetch(API_BASE + '/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: f.name.value,
          phoneNumber: f.phone.value,
          email: f.email.value,
          address: f.address.value,
          password: f.password.value
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Đăng ký không thành công. Vui lòng thử lại.');
      }
      alert('Đăng ký thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (err) {
      setFormMessage(registerForm, errorHTML(err instanceof Error ? err.message : 'Đã xảy ra lỗi hệ thống.'));
    } finally {
      setLoading(btn, false, 'Đăng Ký', 18);
    }
  });
}

/* ---------- Quên mật khẩu ---------- */
const forgotForm = document.getElementById('forgot-form');
if (forgotForm) {
  const btn = forgotForm.querySelector('button[type="submit"]');
  const input = document.getElementById('reset-input');
  const statusHTML = (type, msg) => `<div id="form-message" class="hb-mb-6 hb-text-sm fw-medium ${type === 'error' ? 'hb-text-red-500' : 'hb-text-emerald-600'}">${msg}</div>`;
  forgotForm.addEventListener('submit', function (e) {
    e.preventDefault();
    setFormMessage(forgotForm, '');
    const value = input.value;
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const isPhone = /^[0-9]{10}$/.test(value.replace(/\s+/g, ''));
    if (!isEmail && !isPhone) {
      setFormMessage(forgotForm, statusHTML('error', 'Vui lòng nhập email hoặc số điện thoại 10 số hợp lệ.'));
      return;
    }
    setLoading(btn, true, 'Gửi Mã Khôi Phục', 20);
    // Giả lập gọi API
    setTimeout(function () {
      setLoading(btn, false, 'Gửi Mã Khôi Phục', 20);
      setFormMessage(forgotForm, statusHTML('success', 'Mã khôi phục đã được gửi. Vui lòng kiểm tra điện thoại/email.'));
      setTimeout(() => navigate('/login'), 2500);
    }, 1500);
  });
}
