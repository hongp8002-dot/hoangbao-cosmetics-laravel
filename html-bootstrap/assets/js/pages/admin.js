/* ==========================================================================
   KÊNH QUẢN TRỊ ADMIN (admin.html) – BẢN ĐƠN GIẢN (2 ROLES)
   Role 1: ADMIN (Quản lý sản phẩm, loại sản phẩm, đơn hàng)
   Role 2: CUSTOMER (Mua hàng, giỏ hàng, quản lý đơn cá nhân)
   Thiết kế: Vuông vức (rounded-0), phẳng, tối giản, chuẩn Bootstrap mặc định
   ========================================================================== */

(function () {
  const root = document.getElementById('admin-root');
  if (!root) return;

  // Trạng thái ứng dụng
  let currentUser = Auth.getUser();
  let activeTab = 'dashboard'; // 'dashboard' | 'products' | 'categories' | 'orders'

  // Phân trang sản phẩm
  let productCurrentPage = 1;
  const PRODUCTS_PER_PAGE = 10;
  let productSearch = '';
  let productCatFilter = 'all';
  let productStockFilter = 'all';

  // Lọc đơn hàng
  let orderStatusFilter = 'all'; // 'all' | 'pending' | 'shipping' | 'delivered' | 'cancelled'
  let orderSearch = '';

  // Modal instances & editing items
  let editingProduct = null;
  let editingCategory = null;
  let viewingOrder = null;

  // ==========================================================================
  // 1. DATA HELPERS (SẢN PHẨM, LOẠI SP, ĐƠN HÀNG)
  // ==========================================================================

  function getProducts() {
    try {
      const custom = localStorage.getItem('hb_custom_products');
      if (custom) {
        const parsed = JSON.parse(custom);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    const base = typeof PRODUCTS !== 'undefined' ? PRODUCTS : [];
    const cloned = JSON.parse(JSON.stringify(base));
    try {
      localStorage.setItem('hb_custom_products', JSON.stringify(cloned));
    } catch (e) {}
    return cloned;
  }

  function saveProducts(list) {
    try {
      localStorage.setItem('hb_custom_products', JSON.stringify(list));
      if (typeof PRODUCTS !== 'undefined') {
        PRODUCTS.splice(0, PRODUCTS.length, ...list);
      }
    } catch (e) {
      console.error('Lỗi lưu sản phẩm:', e);
    }
  }

  function getCategories() {
    try {
      const custom = localStorage.getItem('hb_custom_categories');
      if (custom) {
        const parsed = JSON.parse(custom);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    const base = typeof CATEGORIES !== 'undefined' ? CATEGORIES : [];
    const cloned = JSON.parse(JSON.stringify(base));
    try {
      localStorage.setItem('hb_custom_categories', JSON.stringify(cloned));
    } catch (e) {}
    return cloned;
  }

  function saveCategories(list) {
    try {
      localStorage.setItem('hb_custom_categories', JSON.stringify(list));
      if (typeof CATEGORIES !== 'undefined') {
        CATEGORIES.splice(0, CATEGORIES.length, ...list);
      }
    } catch (e) {
      console.error('Lỗi lưu danh mục:', e);
    }
  }

  function getOrders() {
    try {
      const saved = localStorage.getItem('all_placed_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}

    // Dữ liệu đơn hàng mẫu ban đầu
    const defaultOrders = [
      {
        id: 'HBC-98124',
        date: '30/09/2026 - 14:20',
        status: 'pending',
        statusText: 'Chờ xác nhận',
        total: 435000,
        subtotal: 435000,
        shippingFee: 0,
        customerName: 'Nguyễn Văn An',
        phone: '0912345678',
        email: 'an.nguyen@gmail.com',
        shippingAddress: '123 Cách Mạng Tháng 8, P. 5, Q. 10, TP. HCM',
        paymentMethod: 'Thanh toán khi nhận hàng (COD)',
        note: 'Giao trong giờ hành chính giúp em',
        items: [
          {
            id: 1,
            name: 'Hũ Kem Dưỡng Ẩm Chuyên Sâu Cho Da Khô Cetaphil Moisturizing Cream',
            price: 435000,
            quantity: 1,
            size: '566g',
            image: 'cham-soc-toc-ca-nhan/cetaphil/duong-am/hu-kem-duong-am-cetaphil-soothing-moisturizing-cream-2.jpg'
          }
        ]
      },
      {
        id: 'HBC-82914',
        date: '28/09/2026 - 09:15',
        status: 'shipping',
        statusText: 'Đang vận chuyển',
        total: 580000,
        subtotal: 580000,
        shippingFee: 0,
        customerName: 'Hoàng Bảo',
        phone: '0359490221',
        email: 'hbao4142@gmail.com',
        shippingAddress: '140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP. HCM',
        paymentMethod: 'Thanh toán khi nhận hàng (COD)',
        note: 'Gọi điện thoại trước khi giao 15 phút',
        items: [
          {
            id: 2,
            name: 'Son Kem Lì Mịn Mượt Môi Dưỡng Ẩm Hoàng Bảo',
            price: 290000,
            quantity: 2,
            size: 'Đỏ Ruby',
            image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=200&q=80&auto=format&fit=crop'
          }
        ]
      },
      {
        id: 'HBC-77210',
        date: '27/09/2026 - 16:45',
        status: 'processing',
        statusText: 'Đang chuẩn bị hàng',
        total: 760000,
        subtotal: 760000,
        shippingFee: 0,
        customerName: 'Trần Thị Mai',
        phone: '0987654321',
        email: 'mai.tran@gmail.com',
        shippingAddress: '45 Nguyễn Đình Chiểu, P. Đa Kao, Q. 1, TP. HCM',
        paymentMethod: 'Chuyển khoản QR Ngân hàng (VietQR)',
        note: 'Đóng gói bọc bóng khí cẩn thận giúp shop nhé',
        items: [
          {
            id: 3,
            name: 'Sữa Rửa Mặt Dịu Nhẹ Cho Da Nhạy Cảm Cetaphil',
            price: 360000,
            quantity: 1,
            size: '500ml',
            image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&q=80&auto=format&fit=crop'
          },
          {
            id: 4,
            name: 'Kem Chống Nắng Dịu Nhẹ Nâng Tone Kiềm Dầu SPF50+',
            price: 400000,
            quantity: 1,
            size: '50ml',
            image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=200&q=80&auto=format&fit=crop'
          }
        ]
      },
      {
        id: 'HBC-71822',
        date: '24/09/2026 - 11:30',
        status: 'delivered',
        statusText: 'Đã hoàn thành',
        total: 1250000,
        subtotal: 1250000,
        shippingFee: 0,
        customerName: 'Lê Quốc Hưng',
        phone: '0903112233',
        email: 'hung.le@gmail.com',
        shippingAddress: '78 Lê Lợi, P. Bến Nghé, Q. 1, TP. HCM',
        paymentMethod: 'Ví điện tử MoMo',
        note: 'Để ở quầy lễ tân bảo vệ tòa nhà',
        items: [
          {
            id: 5,
            name: 'Tinh Chất Serum Phục Hồi Và Sáng Da',
            price: 450000,
            quantity: 2,
            size: '30ml',
            image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=200&q=80&auto=format&fit=crop'
          },
          {
            id: 6,
            name: 'Nước Tẩy Trang Sạch Sâu Dịu Nhẹ Micellar',
            price: 350000,
            quantity: 1,
            size: '400ml',
            image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&q=80&auto=format&fit=crop'
          }
        ]
      },
      {
        id: 'HBC-65003',
        date: '20/09/2026 - 08:10',
        status: 'cancelled',
        statusText: 'Đã hủy',
        total: 320000,
        subtotal: 320000,
        shippingFee: 0,
        customerName: 'Phạm Thùy Linh',
        phone: '0934567890',
        email: 'linh.pham@gmail.com',
        shippingAddress: '12 Nam Kỳ Khởi Nghĩa, Q. 1, TP. HCM',
        paymentMethod: 'Thanh toán khi nhận hàng (COD)',
        note: 'Khách hàng đổi ý muốn đổi sang sản phẩm khác',
        items: [
          {
            id: 7,
            name: 'Mặt Nạ Đất Sét Hút Dầu Núi Lửa',
            price: 160000,
            quantity: 2,
            size: '100g',
            image: 'https://images.unsplash.com/photo-1567928815104-b6903f56db70?w=200&q=80&auto=format&fit=crop'
          }
        ]
      }
    ];

    try {
      localStorage.setItem('all_placed_orders', JSON.stringify(defaultOrders));
    } catch (e) {}
    return defaultOrders;
  }

  function saveOrders(list) {
    try {
      localStorage.setItem('all_placed_orders', JSON.stringify(list));
    } catch (e) {
      console.error('Lỗi lưu đơn hàng:', e);
    }
  }

  // Cập nhật trạng thái đơn hàng & đồng bộ tới khách hàng
  function updateOrderStatus(orderId, newStatus) {
    const orders = getOrders();
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return;

    orders[idx].status = newStatus;
    if (newStatus === 'pending') orders[idx].statusText = 'Chờ xác nhận';
    else if (newStatus === 'processing') orders[idx].statusText = 'Đang chuẩn bị hàng';
    else if (newStatus === 'shipping') orders[idx].statusText = 'Đang vận chuyển';
    else if (newStatus === 'delivered') orders[idx].statusText = 'Đã hoàn thành';
    else if (newStatus === 'cancelled') orders[idx].statusText = 'Đã hủy';

    saveOrders(orders);

    // Đồng bộ vào đơn hàng cá nhân nếu khách có SĐT
    if (orders[idx].phone) {
      try {
        const phoneKey = 'orders_' + orders[idx].phone.trim();
        const userOrders = JSON.parse(localStorage.getItem(phoneKey) || '[]');
        const uIdx = userOrders.findIndex(o => o.id === orderId);
        if (uIdx > -1) {
          userOrders[uIdx].status = newStatus;
          userOrders[uIdx].statusText = orders[idx].statusText;
          localStorage.setItem(phoneKey, JSON.stringify(userOrders));
        }
      } catch (e) {}
    }

    showToast(`Đã cập nhật đơn hàng ${orderId} sang "${orders[idx].statusText}"`, 'success');
  }

  // Toast thông báo phẳng, vuông vức
  function showToast(message, type = 'success') {
    let container = document.getElementById('admin-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'admin-toast-container';
      container.className = 'position-fixed top-0 end-0 p-3';
      container.style.zIndex = '9999';
      document.body.appendChild(container);
    }

    const toastEl = document.createElement('div');
    const bgClass = type === 'success' ? 'bg-dark text-white' : type === 'danger' ? 'bg-danger text-white' : 'bg-secondary text-white';
    toastEl.className = `${bgClass} border rounded-0 p-3 mb-2 shadow-sm d-flex align-items-center justify-content-between gap-3`;
    toastEl.style.minWidth = '280px';
    toastEl.style.fontSize = '13px';
    toastEl.innerHTML = `
      <div>${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-white btn-sm" aria-label="Close"></button>
    `;

    toastEl.querySelector('.btn-close').addEventListener('click', () => toastEl.remove());
    container.appendChild(toastEl);
    setTimeout(() => {
      if (toastEl.parentNode) toastEl.remove();
    }, 3500);
  }

  // ==========================================================================
  // 2. MÀN HÌNH CHƯA ĐĂNG NHẬP / ROLE CUSTOMER
  // ==========================================================================

  function renderGuestLogin() {
    setHTML(root, `
      <div class="min-vh-100 d-flex flex-column bg-light">
        <!-- Topbar tối giản -->
        <header class="bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-2">
            <span class="fw-bold text-dark fs-5">HOÀNG BẢO ADMIN</span>
            <span class="badge bg-light text-danger border rounded-0 text-uppercase" style="font-size: 11px;">Bản Đơn Giản (2 Roles)</span>
          </div>
          <a href="index.html" class="btn btn-sm btn-outline-secondary rounded-0 text-decoration-none">
            ${icon('Home', 14)} Về Trang Bán Hàng
          </a>
        </header>

        <!-- Form đăng nhập Admin -->
        <main class="flex-grow-1 d-flex align-items-center justify-content-center p-3">
          <div class="bg-white border rounded-0 p-4 w-100" style="max-width: 480px;">
            <div class="text-center mb-4">
              <div class="badge bg-dark text-white rounded-0 px-2 py-1 mb-2">QUẢN TRỊ VIÊN (ADMIN)</div>
              <h5 class="fw-bold text-dark mb-1">Đăng Nhập Quản Trị</h5>
              <p class="text-secondary small mb-0">Hệ thống gồm 2 role: <strong>Admin</strong> (quản lý sản phẩm, loại SP, đơn hàng) và <strong>Customer</strong> (mua hàng).</p>
            </div>

            <!-- Khối đăng nhập nhanh 1-Click cho Admin -->
            <div class="p-3 bg-light border rounded-0 mb-4">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="small fw-bold text-dark">Tài khoản Admin mẫu:</span>
                <span class="badge bg-success-subtle text-success border rounded-0">Role: ADMIN</span>
              </div>
              <div class="small text-secondary mb-2">
                Tài khoản: <code>admin</code> (hoặc <code>0988888888</code>) / Mật khẩu: <code>admin123</code>
              </div>
              <button id="btn-admin-one-click" class="btn btn-danger w-100 rounded-0 btn-sm fw-semibold text-uppercase py-2">
                ${icon('LogIn', 14)} Đăng Nhập Nhanh Với Quyền Admin (1-Click)
              </button>
            </div>

            <form id="admin-login-form">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary mb-1">Tài khoản / Số điện thoại</label>
                <input type="text" id="admin-input-user" required class="form-control form-control-sm rounded-0" placeholder="admin" value="admin" />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary mb-1">Mật khẩu</label>
                <input type="password" id="admin-input-pass" required class="form-control form-control-sm rounded-0" placeholder="admin123" value="admin123" />
              </div>
              <button type="submit" class="btn btn-dark w-100 rounded-0 btn-sm fw-semibold text-uppercase py-2 mb-3">
                Đăng Nhập
              </button>
              <div class="text-center">
                <a href="index.html" class="text-secondary small text-decoration-none">
                  ← Quay lại trang mua sắm (Khách hàng)
                </a>
              </div>
            </form>
          </div>
        </main>
      </div>
    `);

    // Sự kiện 1-Click Login Admin
    document.getElementById('btn-admin-one-click')?.addEventListener('click', function () {
      loginAsAdmin();
    });

    // Submit form login
    document.getElementById('admin-login-form')?.addEventListener('submit', function (e) {
      e.preventDefault();
      const u = document.getElementById('admin-input-user').value.trim();
      const p = document.getElementById('admin-input-pass').value;

      if ((u === 'admin' || u === '0988888888' || u === 'admin@hoangbaoshop.vn') && (p === 'admin123' || p === '123456')) {
        loginAsAdmin();
      } else {
        alert('Tài khoản hoặc mật khẩu không chính xác! Hãy dùng tài khoản mẫu: admin / admin123');
      }
    });
  }

  function loginAsAdmin() {
    const adminUser = {
      name: 'Quản Trị Viên Hoàng Bảo',
      phone: '0988888888',
      email: 'admin@hoangbaoshop.vn',
      role: 'ADMIN',
      address: '140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP. HCM',
      gender: 'male',
      birthday: '1998-05-20',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80&auto=format&fit=crop'
    };
    localStorage.setItem('currentUser', JSON.stringify(adminUser));
    localStorage.setItem('token', 'admin-token-' + Date.now());
    currentUser = adminUser;
    renderApp();
  }

  function renderCustomerNotice(user) {
    setHTML(root, `
      <div class="min-vh-100 d-flex flex-column bg-light">
        <header class="bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
          <div class="fw-bold text-dark fs-5">HOÀNG BẢO ADMIN</div>
          <a href="index.html" class="btn btn-sm btn-outline-secondary rounded-0 text-decoration-none">
            ${icon('Home', 14)} Về Trang Bán Hàng
          </a>
        </header>

        <main class="flex-grow-1 d-flex align-items-center justify-content-center p-3">
          <div class="bg-white border rounded-0 p-4 w-100 text-center" style="max-width: 520px;">
            <div class="text-warning mb-2">${icon('AlertTriangle', 36)}</div>
            <h5 class="fw-bold text-dark mb-2">Thông Báo Phân Quyền (2 Roles)</h5>
            <p class="text-secondary small mb-3">
              Bạn đang đăng nhập với tài khoản <strong>Khách Hàng (Customer: ${escapeHtml(user.name)})</strong>.<br />
              Trang này chỉ dành cho vai trò <strong>Quản Trị Viên (Admin)</strong> để quản lý sản phẩm, loại sản phẩm và đơn hàng.
            </p>

            <div class="p-3 bg-light border rounded-0 text-start small mb-4">
              <div class="fw-bold text-dark mb-1">Mô hình phân quyền của hệ thống:</div>
              <div>• <strong>Admin:</strong> Quản lý sản phẩm, loại sản phẩm, đơn hàng.</div>
              <div>• <strong>Customer:</strong> Mua hàng, giỏ hàng, xem đơn cá nhân (ở trang Profile).</div>
            </div>

            <div class="d-flex flex-column gap-2">
              <button id="btn-promote-admin" class="btn btn-danger rounded-0 btn-sm py-2 fw-semibold text-uppercase">
                ${icon('ShieldCheck', 15)} Chuyển Sang Quyền Admin (Thử Nghiệm)
              </button>
              <a href="index.html" class="btn btn-outline-dark rounded-0 btn-sm py-2 fw-semibold text-uppercase">
                ${icon('ShoppingBag', 15)} Về Trang Mua Sắm (Customer)
              </a>
              <button id="btn-logout-cust" class="btn btn-link text-secondary rounded-0 btn-sm">
                Đăng Xuất Khỏi Tài Khoản Hiện Tại
              </button>
            </div>
          </div>
        </main>
      </div>
    `);

    document.getElementById('btn-promote-admin')?.addEventListener('click', function () {
      user.role = 'ADMIN';
      localStorage.setItem('currentUser', JSON.stringify(user));
      currentUser = user;
      renderApp();
    });

    document.getElementById('btn-logout-cust')?.addEventListener('click', function () {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('token');
      currentUser = null;
      renderGuestLogin();
    });
  }

  // ==========================================================================
  // 3. GIAO DIỆN CHÍNH QUẢN TRỊ ADMIN (VUÔNG VỨC, MẶC ĐỊNH, ĐƠN GIẢN)
  // ==========================================================================

  function renderApp() {
    if (!currentUser) {
      renderGuestLogin();
      return;
    }
    if (currentUser.role !== 'ADMIN') {
      renderCustomerNotice(currentUser);
      return;
    }

    const products = getProducts();
    const categories = getCategories();
    const orders = getOrders();

    // Tính toán số liệu thống kê
    const pendingOrdersCount = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;

    setHTML(root, `
      <div class="min-vh-100 d-flex flex-column bg-light text-dark">
        <!-- TOPBAR QUẢN TRỊ ADMIN -->
        <header class="bg-white border-bottom sticky-top py-2 px-3 px-lg-4">
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2">
              <span class="fw-bold text-dark fs-5 text-uppercase">Hoàng Bảo Admin</span>
              <span class="badge bg-light text-danger border rounded-0 text-uppercase d-none d-sm-inline-block" style="font-size: 11px;">
                Bản Đơn Giản (2 Roles)
              </span>
            </div>

            <div class="d-flex align-items-center gap-2">
              <a href="index.html" class="btn btn-sm btn-outline-secondary rounded-0 text-decoration-none d-flex align-items-center gap-1" style="font-size: 12px;">
                ${icon('Home', 14)} <span class="d-none d-md-inline">Xem Website Khách</span>
              </a>

              <button id="btn-switch-role" class="btn btn-sm btn-outline-primary rounded-0 d-flex align-items-center gap-1" style="font-size: 12px;">
                ${icon('Users', 14)} <span class="d-none d-md-inline">Đổi Sang Role Customer</span>
              </button>

              <div class="vr mx-1 d-none d-sm-block"></div>

              <div class="d-flex align-items-center gap-2">
                <span class="badge bg-dark text-white rounded-0 px-2 py-1" style="font-size: 11px;">ROLE: ADMIN</span>
                <span class="small fw-semibold text-dark text-truncate d-none d-sm-inline" style="max-width: 150px;">
                  ${escapeHtml(currentUser.name || 'Admin')}
                </span>
                <button id="btn-admin-logout" class="btn btn-sm btn-outline-danger rounded-0 p-1 px-2" title="Đăng xuất" style="font-size: 12px;">
                  ${icon('LogOut', 14)} <span class="d-none d-lg-inline">Đăng Xuất</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- CONTAINER CHÍNH: 2 CỘT GIỐNG TRANG PROFILE -->
        <div class="container-fluid px-3 px-lg-4 py-3 flex-grow-1">
          <!-- BREADCRUMB -->
          <div class="d-flex justify-content-between align-items-center mb-3">
            <nav class="small text-secondary">
              <a href="index.html" class="text-secondary text-decoration-none">Trang chủ</a> / 
              <a href="admin.html" class="text-secondary text-decoration-none">Quản trị</a> / 
              <span class="text-dark fw-semibold text-capitalize" id="crumb-active-tab">${tabName(activeTab)}</span>
            </nav>
            <div class="small text-secondary d-none d-md-block">
              Hệ thống bán hàng trực tuyến • Phiên bản quản lý tinh gọn
            </div>
          </div>

          <div class="row g-3">
            <!-- CỘT TRÁI: SIDEBAR MENU QUẢN TRỊ -->
            <div class="col-12 col-md-3 col-xl-2">
              <div class="bg-white border rounded-0 p-3 mb-3">
                <!-- Thông tin Admin -->
                <div class="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom">
                  <div class="bg-dark text-white rounded-0 d-flex align-items-center justify-content-center fw-bold" style="width: 40px; height: 40px;">
                    AD
                  </div>
                  <div class="overflow-hidden">
                    <div class="fw-bold text-dark text-truncate small">${escapeHtml(currentUser.name || 'Admin')}</div>
                    <div class="text-success small" style="font-size: 11px;">● Trực tuyến</div>
                  </div>
                </div>

                <!-- Danh sách Menu các Tab -->
                <div class="admin-sidebar small">
                  <div class="fw-bold text-dark mb-2 text-uppercase" style="font-size: 11px; letter-spacing: 0.5px;">
                    Chức Năng Quản Trị
                  </div>
                  <ul class="list-unstyled space-y-1 mb-3">
                    <li>
                      <button data-tab="dashboard" class="w-100 text-start btn btn-sm rounded-0 py-2 d-flex align-items-center justify-content-between ${activeTab === 'dashboard' ? 'btn-danger text-white' : 'btn-light text-dark'}">
                        <span class="d-flex align-items-center gap-2">
                          ${icon('LayoutDashboard', 15)} Tổng Quan
                        </span>
                      </button>
                    </li>
                    <li class="mt-1">
                      <button data-tab="products" class="w-100 text-start btn btn-sm rounded-0 py-2 d-flex align-items-center justify-content-between ${activeTab === 'products' ? 'btn-danger text-white' : 'btn-light text-dark'}">
                        <span class="d-flex align-items-center gap-2">
                          ${icon('Package', 15)} Sản Phẩm
                        </span>
                        <span class="badge bg-secondary-subtle text-secondary rounded-0">${products.length}</span>
                      </button>
                    </li>
                    <li class="mt-1">
                      <button data-tab="categories" class="w-100 text-start btn btn-sm rounded-0 py-2 d-flex align-items-center justify-content-between ${activeTab === 'categories' ? 'btn-danger text-white' : 'btn-light text-dark'}">
                        <span class="d-flex align-items-center gap-2">
                          ${icon('Layers', 15)} Loại Sản Phẩm
                        </span>
                        <span class="badge bg-secondary-subtle text-secondary rounded-0">${categories.length}</span>
                      </button>
                    </li>
                    <li class="mt-1">
                      <button data-tab="orders" class="w-100 text-start btn btn-sm rounded-0 py-2 d-flex align-items-center justify-content-between ${activeTab === 'orders' ? 'btn-danger text-white' : 'btn-light text-dark'}">
                        <span class="d-flex align-items-center gap-2">
                          ${icon('ShoppingCart', 15)} Đơn Hàng
                        </span>
                        ${pendingOrdersCount > 0 ? `<span class="badge bg-warning text-dark rounded-0">${pendingOrdersCount}</span>` : `<span class="badge bg-secondary-subtle text-secondary rounded-0">${orders.length}</span>`}
                      </button>
                    </li>
                  </ul>

                  <!-- Ghi chú về 2 role -->
                  <div class="p-2 bg-light border rounded-0 small text-secondary mb-3" style="font-size: 11px;">
                    <div class="fw-bold text-dark mb-1">Mô hình 2 Roles:</div>
                    <div>• <strong>Admin:</strong> Quản lý SP, Loại SP, Đơn hàng</div>
                    <div>• <strong>Customer:</strong> Mua hàng, Giỏ hàng, Đơn cá nhân</div>
                  </div>

                  <div class="border-top pt-2">
                    <button id="btn-side-logout" class="btn btn-sm btn-link text-danger text-decoration-none p-0 d-flex align-items-center gap-1" style="font-size: 12px;">
                      ${icon('LogOut', 14)} Đăng xuất
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- CỘT PHẢI: KHUNG LÀM VIỆC CHÍNH -->
            <div class="col-12 col-md-9 col-xl-10">
              <div class="bg-white border rounded-0 p-3 p-md-4" id="admin-main-panel">
                <!-- Nội dung từng tab render ở đây -->
              </div>
            </div>
          </div>
        </div>

        <!-- MODAL THÊM / SỬA SẢN PHẨM -->
        <div class="modal fade" id="modal-product" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content rounded-0 border">
              <div class="modal-header rounded-0 bg-light py-2 px-3 border-bottom">
                <h6 class="modal-title fw-bold text-dark mb-0" id="modal-product-title">Thêm Sản Phẩm Mới</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <form id="form-product-modal">
                <div class="modal-body p-3">
                  <div class="row g-3">
                    <div class="col-12 col-md-8">
                      <label class="form-label small fw-semibold text-secondary mb-1">Tên sản phẩm *</label>
                      <input type="text" name="name" required class="form-control form-control-sm rounded-0" placeholder="Ví dụ: Son Kem Lì Mịn Mượt Môi Cetaphil..." />
                    </div>
                    <div class="col-12 col-md-4">
                      <label class="form-label small fw-semibold text-secondary mb-1">Mã SKU *</label>
                      <input type="text" name="sku" required class="form-control form-control-sm rounded-0" placeholder="CTP-CRM-01" />
                    </div>

                    <div class="col-12 col-md-6">
                      <label class="form-label small fw-semibold text-secondary mb-1">Loại sản phẩm (Danh mục) *</label>
                      <select name="category" required class="form-select form-select-sm rounded-0" id="modal-product-cat-select">
                        <!-- Đổ options từ categories -->
                      </select>
                    </div>
                    <div class="col-12 col-md-6">
                      <label class="form-label small fw-semibold text-secondary mb-1">Thương hiệu</label>
                      <input type="text" name="brand" class="form-control form-control-sm rounded-0" placeholder="Cetaphil, Romand, Cocoon..." />
                    </div>

                    <div class="col-12 col-md-6">
                      <label class="form-label small fw-semibold text-secondary mb-1">Giá bán (VNĐ) *</label>
                      <input type="number" name="price" required min="1000" step="1000" class="form-control form-control-sm rounded-0" placeholder="250000" />
                    </div>
                    <div class="col-12 col-md-6">
                      <label class="form-label small fw-semibold text-secondary mb-1">Giá gốc / Giá niêm yết (VNĐ)</label>
                      <input type="number" name="originalPrice" min="0" step="1000" class="form-control form-control-sm rounded-0" placeholder="300000" />
                    </div>

                    <div class="col-12 col-md-6">
                      <label class="form-label small fw-semibold text-secondary mb-1">Dung tích / Quy cách</label>
                      <input type="text" name="capacity" class="form-control form-control-sm rounded-0" placeholder="500ml, 566g, 50g..." />
                    </div>
                    <div class="col-12 col-md-6">
                      <label class="form-label small fw-semibold text-secondary mb-1">Tình trạng kho hàng</label>
                      <div class="d-flex gap-3 pt-1">
                        <div class="form-check">
                          <input class="form-check-input rounded-0" type="radio" name="inStock" id="stock-yes" value="true" checked>
                          <label class="form-check-label small" for="stock-yes">Còn hàng</label>
                        </div>
                        <div class="form-check">
                          <input class="form-check-input rounded-0" type="radio" name="inStock" id="stock-no" value="false">
                          <label class="form-check-label small" for="stock-no">Hết hàng</label>
                        </div>
                      </div>
                    </div>

                    <div class="col-12">
                      <label class="form-label small fw-semibold text-secondary mb-1">Đường dẫn hình ảnh (URL)</label>
                      <input type="text" name="image" class="form-control form-control-sm rounded-0 mb-1" placeholder="https://... hoặc đường dẫn assets/..." />
                      <div class="small text-secondary" style="font-size: 11px;">
                        Gợi ý ảnh mẫu: 
                        <a href="javascript:void(0)" class="quick-img text-decoration-none me-2" data-src="https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80&auto=format&fit=crop">[Kem dưỡng]</a>
                        <a href="javascript:void(0)" class="quick-img text-decoration-none me-2" data-src="https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&q=80&auto=format&fit=crop">[Son môi]</a>
                        <a href="javascript:void(0)" class="quick-img text-decoration-none me-2" data-src="https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&q=80&auto=format&fit=crop">[Chống nắng]</a>
                        <a href="javascript:void(0)" class="quick-img text-decoration-none" data-src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80&auto=format&fit=crop">[Serum]</a>
                      </div>
                    </div>

                    <div class="col-12">
                      <label class="form-label small fw-semibold text-secondary mb-1">Mô tả sản phẩm</label>
                      <textarea name="description" rows="3" class="form-control form-control-sm rounded-0" placeholder="Mô tả công dụng, thành phần nổi bật..."></textarea>
                    </div>
                  </div>
                </div>
                <div class="modal-footer rounded-0 bg-light py-2 px-3 border-top">
                  <button type="button" class="btn btn-sm btn-outline-secondary rounded-0 px-3" data-bs-dismiss="modal">Hủy</button>
                  <button type="submit" class="btn btn-sm btn-danger rounded-0 px-4 fw-semibold">Lưu Sản Phẩm</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- MODAL THÊM / SỬA LOẠI SẢN PHẨM -->
        <div class="modal fade" id="modal-category" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content rounded-0 border">
              <div class="modal-header rounded-0 bg-light py-2 px-3 border-bottom">
                <h6 class="modal-title fw-bold text-dark mb-0" id="modal-category-title">Thêm Loại Sản Phẩm Mới</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <form id="form-category-modal">
                <div class="modal-body p-3">
                  <div class="mb-3">
                    <label class="form-label small fw-semibold text-secondary mb-1">Tên loại sản phẩm *</label>
                    <input type="text" name="name" required class="form-control form-control-sm rounded-0" placeholder="Ví dụ: Nước Hoa, Phấn Nước..." />
                  </div>
                  <div class="mb-3">
                    <label class="form-label small fw-semibold text-secondary mb-1">Slug (Đường dẫn tĩnh) *</label>
                    <input type="text" name="slug" required class="form-control form-control-sm rounded-0" placeholder="nuoc-hoa, phan-nuoc..." />
                  </div>
                  <div class="mb-3">
                    <label class="form-label small fw-semibold text-secondary mb-1">Mô tả loại sản phẩm</label>
                    <textarea name="description" rows="3" class="form-control form-control-sm rounded-0" placeholder="Mô tả ngắn về nhóm mặt hàng này..."></textarea>
                  </div>
                </div>
                <div class="modal-footer rounded-0 bg-light py-2 px-3 border-top">
                  <button type="button" class="btn btn-sm btn-outline-secondary rounded-0 px-3" data-bs-dismiss="modal">Hủy</button>
                  <button type="submit" class="btn btn-sm btn-danger rounded-0 px-4 fw-semibold">Lưu Loại Sản Phẩm</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- MODAL XEM CHI TIẾT ĐƠN HÀNG -->
        <div class="modal fade" id="modal-order-detail" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content rounded-0 border" id="modal-order-content">
              <!-- Nội dung đơn hàng render động -->
            </div>
          </div>
        </div>

      </div>
    `);

    // Gắn sự kiện chuyển tab
    root.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', function () {
        activeTab = this.getAttribute('data-tab');
        renderApp();
      });
    });

    // Chuyển sang role Customer (để test)
    document.getElementById('btn-switch-role')?.addEventListener('click', function () {
      currentUser.role = 'CUSTOMER';
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      alert('Đã chuyển sang vai trò KHÁCH HÀNG (Customer). Bây giờ bạn có thể trải nghiệm mua sắm, đặt hàng và xem trang Profile!');
      navigate('/profile');
    });

    // Đăng xuất
    const handleLogout = function () {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('token');
      currentUser = null;
      renderGuestLogin();
    };
    document.getElementById('btn-admin-logout')?.addEventListener('click', handleLogout);
    document.getElementById('btn-side-logout')?.addEventListener('click', handleLogout);

    // Gợi ý ảnh nhanh trong modal sản phẩm
    root.querySelectorAll('.quick-img').forEach(a => {
      a.addEventListener('click', function () {
        const input = root.querySelector('input[name="image"]');
        if (input) input.value = this.getAttribute('data-src');
      });
    });

    // Tự sinh slug khi gõ tên loại sản phẩm
    const catNameInput = root.querySelector('#form-category-modal input[name="name"]');
    const catSlugInput = root.querySelector('#form-category-modal input[name="slug"]');
    if (catNameInput && catSlugInput) {
      catNameInput.addEventListener('input', function () {
        if (!editingCategory) {
          catSlugInput.value = toSlug(this.value);
        }
      });
    }

    // Render tab hiện tại
    renderTabContent();
  }

  function tabName(t) {
    switch (t) {
      case 'dashboard': return 'Tổng Quan';
      case 'products': return 'Quản Lý Sản Phẩm';
      case 'categories': return 'Quản Lý Loại Sản Phẩm';
      case 'orders': return 'Quản Lý Đơn Hàng';
      default: return 'Tổng Quan';
    }
  }

  function toSlug(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/([^0-9a-z-\s])/g, '')
      .replace(/(\s+)/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // ==========================================================================
  // 4. RENDER CÁC TAB NỘI DUNG
  // ==========================================================================

  function renderTabContent() {
    const panel = document.getElementById('admin-main-panel');
    if (!panel) return;

    if (activeTab === 'dashboard') {
      renderDashboard(panel);
    } else if (activeTab === 'products') {
      renderProductsTab(panel);
    } else if (activeTab === 'categories') {
      renderCategoriesTab(panel);
    } else if (activeTab === 'orders') {
      renderOrdersTab(panel);
    }
  }

  // --------------------------------------------------------------------------
  // TAB 1: TỔNG QUAN (DASHBOARD)
  // --------------------------------------------------------------------------
  function renderDashboard(panel) {
    const products = getProducts();
    const categories = getCategories();
    const orders = getOrders();

    const inStockCount = products.filter(p => p.inStock !== false).length;
    const outOfStockCount = products.length - inStockCount;
    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'processing');
    const shippingOrders = orders.filter(o => o.status === 'shipping');
    const deliveredOrders = orders.filter(o => o.status === 'delivered');

    // Doanh thu ước tính (tính các đơn không bị hủy)
    const totalRevenue = orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    const recentOrders = orders.slice(0, 5);
    const recentProducts = products.slice(0, 5);

    setHTML(panel, `
      <div>
        <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
          <div>
            <h5 class="fw-bold mb-1">Tổng Quan Hệ Thống</h5>
            <p class="text-secondary small mb-0">Thống kê nhanh về Sản phẩm, Danh mục loại sản phẩm và Đơn hàng.</p>
          </div>
          <button id="btn-quick-add-prod" class="btn btn-sm btn-danger rounded-0 d-flex align-items-center gap-1">
            ${icon('Plus', 14)} Thêm Sản Phẩm
          </button>
        </div>

        <!-- 4 Ô THẺ THỐNG KÊ VUÔNG VẮN -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="border rounded-0 p-3 bg-white h-100">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <span class="text-secondary small fw-semibold text-uppercase">Sản Phẩm</span>
                <span class="text-primary">${icon('Package', 18)}</span>
              </div>
              <div class="fs-4 fw-bold text-dark mb-1">${products.length}</div>
              <div class="small text-secondary" style="font-size: 12px;">
                <span class="text-success fw-medium">${inStockCount} còn hàng</span> • <span class="text-danger fw-medium">${outOfStockCount} hết hàng</span>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="border rounded-0 p-3 bg-white h-100">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <span class="text-secondary small fw-semibold text-uppercase">Loại Sản Phẩm</span>
                <span class="text-success">${icon('Layers', 18)}</span>
              </div>
              <div class="fs-4 fw-bold text-dark mb-1">${categories.length}</div>
              <div class="small text-secondary" style="font-size: 12px;">
                Đang phân phối tại cửa hàng
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="border rounded-0 p-3 bg-white h-100">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <span class="text-secondary small fw-semibold text-uppercase">Đơn Hàng</span>
                <span class="text-warning">${icon('ShoppingCart', 18)}</span>
              </div>
              <div class="fs-4 fw-bold text-dark mb-1">${orders.length}</div>
              <div class="small text-secondary" style="font-size: 12px;">
                <span class="text-warning-emphasis fw-medium">${pendingOrders.length} chờ xử lý</span> • <span class="text-primary fw-medium">${shippingOrders.length} đang giao</span>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="border rounded-0 p-3 bg-white h-100">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <span class="text-secondary small fw-semibold text-uppercase">Doanh Thu Ước Tính</span>
                <span class="text-danger">${icon('TrendingUp', 18)}</span>
              </div>
              <div class="fs-4 fw-bold text-danger mb-1">${formatVND(totalRevenue)} đ</div>
              <div class="small text-secondary" style="font-size: 12px;">
                Từ các đơn đã đặt thành công
              </div>
            </div>
          </div>
        </div>

        <!-- 2 CỘT RÚT GỌN: ĐƠN HÀNG MỚI & SẢN PHẨM MỚI -->
        <div class="row g-3">
          <!-- 5 ĐƠN HÀNG MỚI NHẤT -->
          <div class="col-12 col-xl-7">
            <div class="border rounded-0 p-3 bg-white h-100">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold mb-0 text-dark">Đơn Hàng Mới Nhất</h6>
                <button data-goto-tab="orders" class="btn btn-sm btn-link text-decoration-none p-0 text-danger small">
                  Xem tất cả đơn →
                </button>
              </div>

              <div class="table-responsive">
                <table class="table table-bordered table-hover align-middle rounded-0 mb-0 small">
                  <thead class="table-light">
                    <tr>
                      <th class="py-2">Mã đơn</th>
                      <th class="py-2">Khách hàng</th>
                      <th class="py-2 text-end">Tổng tiền</th>
                      <th class="py-2 text-center">Trạng thái</th>
                      <th class="py-2 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${recentOrders.length === 0 ? `
                      <tr><td colspan="5" class="text-center py-3 text-secondary">Chưa có đơn hàng nào</td></tr>
                    ` : recentOrders.map(o => `
                      <tr>
                        <td class="fw-bold">${escapeHtml(o.id)}</td>
                        <td>
                          <div class="fw-medium text-dark">${escapeHtml(o.customerName || 'Khách vãng lai')}</div>
                          <div class="text-secondary" style="font-size: 11px;">${escapeHtml(o.phone || '')}</div>
                        </td>
                        <td class="text-end fw-semibold text-danger">${formatVND(o.total)} đ</td>
                        <td class="text-center">${orderBadge(o.status)}</td>
                        <td class="text-center">
                          <button class="btn btn-xs btn-outline-dark rounded-0 px-2 py-1 btn-view-order" data-order-id="${o.id}" style="font-size: 11px;">
                            Xem
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- 5 SẢN PHẨM MỚI NHẤT -->
          <div class="col-12 col-xl-5">
            <div class="border rounded-0 p-3 bg-white h-100">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold mb-0 text-dark">Sản Phẩm Trong Cửa Hàng</h6>
                <button data-goto-tab="products" class="btn btn-sm btn-link text-decoration-none p-0 text-danger small">
                  Quản lý kho →
                </button>
              </div>

              <div class="table-responsive">
                <table class="table table-bordered table-hover align-middle rounded-0 mb-0 small">
                  <thead class="table-light">
                    <tr>
                      <th class="py-2" style="width: 50px;">Ảnh</th>
                      <th class="py-2">Tên sản phẩm</th>
                      <th class="py-2 text-end">Giá</th>
                      <th class="py-2 text-center">Kho</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${recentProducts.map(p => `
                      <tr>
                        <td class="p-1 text-center">
                          <img src="${getImageUrl(p.image || p.thumbnail)}" alt="img" class="border" style="width: 36px; height: 36px; object-fit: cover;" onerror="imgFallback(this)" />
                        </td>
                        <td>
                          <div class="fw-medium text-truncate text-dark" style="max-width: 170px;" title="${escapeHtml(p.name)}">
                            ${escapeHtml(p.name)}
                          </div>
                          <div class="text-secondary" style="font-size: 11px;">${escapeHtml(p.category || 'Mỹ phẩm')}</div>
                        </td>
                        <td class="text-end fw-semibold text-danger">${formatVND(p.price)} đ</td>
                        <td class="text-center">
                          ${p.inStock !== false ? '<span class="text-success fw-bold" style="font-size: 11px;">Còn</span>' : '<span class="text-danger fw-bold" style="font-size: 11px;">Hết</span>'}
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);

    // Sự kiện nút chuyển tab nhanh
    panel.querySelectorAll('[data-goto-tab]').forEach(btn => {
      btn.addEventListener('click', function () {
        activeTab = this.getAttribute('data-goto-tab');
        renderApp();
      });
    });

    panel.getElementById('btn-quick-add-prod')?.addEventListener('click', function () {
      openProductModal(null);
    });

    panel.querySelectorAll('.btn-view-order').forEach(btn => {
      btn.addEventListener('click', function () {
        const oId = this.getAttribute('data-order-id');
        openOrderDetailModal(oId);
      });
    });
  }

  // --------------------------------------------------------------------------
  // TAB 2: QUẢN LÝ SẢN PHẨM (PRODUCTS)
  // --------------------------------------------------------------------------
  function renderProductsTab(panel) {
    const products = getProducts();
    const categories = getCategories();

    // Lọc danh sách
    let filtered = products.filter(p => {
      if (productSearch) {
        const q = productSearch.toLowerCase();
        const matchName = (p.name || '').toLowerCase().includes(q);
        const matchSku = (p.sku || '').toLowerCase().includes(q);
        if (!matchName && !matchSku) return false;
      }
      if (productCatFilter !== 'all') {
        if ((p.category || '') !== productCatFilter) return false;
      }
      if (productStockFilter === 'instock' && p.inStock === false) return false;
      if (productStockFilter === 'outstock' && p.inStock !== false) return false;
      return true;
    });

    // Phân trang
    const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE));
    if (productCurrentPage > totalPages) productCurrentPage = totalPages;
    const startIndex = (productCurrentPage - 1) * PRODUCTS_PER_PAGE;
    const paginatedProducts = filtered.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);

    setHTML(panel, `
      <div>
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2 border-bottom">
          <div>
            <h5 class="fw-bold mb-1">Quản Lý Sản Phẩm</h5>
            <p class="text-secondary small mb-0">Danh sách các mặt hàng mỹ phẩm, son môi, kem dưỡng, chăm sóc da.</p>
          </div>
          <div class="d-flex gap-2">
            <button id="btn-reset-default-products" class="btn btn-sm btn-outline-secondary rounded-0 text-decoration-none">
              Khôi Phục Mặc Định
            </button>
            <button id="btn-add-product" class="btn btn-sm btn-danger rounded-0 d-flex align-items-center gap-1">
              ${icon('Plus', 14)} Thêm Sản Phẩm Mới
            </button>
          </div>
        </div>

        <!-- BỘ LỌC & TÌM KIẾM SẢN PHẨM -->
        <div class="row g-2 mb-3 align-items-center bg-light p-2 border rounded-0">
          <div class="col-12 col-md-5">
            <div class="input-group input-group-sm">
              <span class="input-group-text rounded-0 bg-white border-end-0">${icon('Search', 14)}</span>
              <input type="text" id="input-prod-search" class="form-control rounded-0 border-start-0" placeholder="Tìm theo tên sản phẩm hoặc mã SKU..." value="${escapeHtml(productSearch)}" />
            </div>
          </div>
          <div class="col-6 col-md-4">
            <select id="select-prod-cat" class="form-select form-select-sm rounded-0">
              <option value="all">-- Tất cả loại sản phẩm --</option>
              ${categories.map(c => `
                <option value="${escapeHtml(c.name)}" ${productCatFilter === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>
              `).join('')}
            </select>
          </div>
          <div class="col-6 col-md-3">
            <select id="select-prod-stock" class="form-select form-select-sm rounded-0">
              <option value="all" ${productStockFilter === 'all' ? 'selected' : ''}>-- Tất cả kho --</option>
              <option value="instock" ${productStockFilter === 'instock' ? 'selected' : ''}>Còn hàng</option>
              <option value="outstock" ${productStockFilter === 'outstock' ? 'selected' : ''}>Hết hàng</option>
            </select>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mb-2 small text-secondary">
          <div>Tìm thấy <strong>${filtered.length}</strong> sản phẩm (Trang ${productCurrentPage}/${totalPages})</div>
        </div>

        <!-- BẢNG DANH SÁCH SẢN PHẨM -->
        <div class="table-responsive mb-3">
          <table class="table table-bordered table-hover align-middle rounded-0 mb-0 small">
            <thead class="table-light">
              <tr>
                <th class="py-2 text-center" style="width: 55px;">Ảnh</th>
                <th class="py-2" style="width: 110px;">Mã SKU</th>
                <th class="py-2">Tên sản phẩm</th>
                <th class="py-2">Loại sản phẩm</th>
                <th class="py-2 text-end" style="width: 120px;">Giá bán</th>
                <th class="py-2 text-center" style="width: 100px;">Trạng thái</th>
                <th class="py-2 text-center" style="width: 130px;">Hành động</th>
              </tr>
            </thead>
            <tbody>
              ${paginatedProducts.length === 0 ? `
                <tr><td colspan="7" class="text-center py-4 text-secondary">Không tìm thấy sản phẩm nào phù hợp bộ lọc</td></tr>
              ` : paginatedProducts.map(p => `
                <tr>
                  <td class="p-1 text-center">
                    <img src="${getImageUrl(p.image || p.thumbnail)}" alt="img" class="border" style="width: 44px; height: 44px; object-fit: cover;" onerror="imgFallback(this)" />
                  </td>
                  <td><code class="text-dark fw-bold">${escapeHtml(p.sku || 'SKU-' + p.id)}</code></td>
                  <td>
                    <div class="fw-semibold text-dark">${escapeHtml(p.name)}</div>
                    <div class="text-secondary" style="font-size: 11px;">
                      ${p.brand ? `Thương hiệu: ${escapeHtml(p.brand)} • ` : ''}
                      ${p.capacity ? `Quy cách: ${escapeHtml(p.capacity)}` : ''}
                    </div>
                  </td>
                  <td><span class="badge bg-light text-dark border rounded-0">${escapeHtml(p.category || 'Mỹ phẩm')}</span></td>
                  <td class="text-end">
                    <div class="fw-bold text-danger">${formatVND(p.price)} đ</div>
                    ${p.originalPrice && p.originalPrice > p.price ? `<del class="text-secondary" style="font-size: 11px;">${formatVND(p.originalPrice)} đ</del>` : ''}
                  </td>
                  <td class="text-center">
                    ${p.inStock !== false ? '<span class="badge bg-success-subtle text-success border rounded-0">Còn hàng</span>' : '<span class="badge bg-danger-subtle text-danger border rounded-0">Hết hàng</span>'}
                  </td>
                  <td class="text-center">
                    <div class="btn-group btn-group-sm">
                      <button class="btn btn-outline-dark rounded-0 px-2 btn-edit-prod" data-id="${p.id}" title="Chỉnh sửa">
                        ${icon('Edit', 13)} Sửa
                      </button>
                      <button class="btn btn-outline-danger rounded-0 px-2 btn-delete-prod" data-id="${p.id}" title="Xóa">
                        ${icon('Trash2', 13)} Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- PHÂN TRANG VUÔNG VẮN -->
        ${totalPages > 1 ? `
          <div class="d-flex justify-content-center gap-1">
            <button class="btn btn-sm btn-outline-secondary rounded-0 btn-page" data-page="${productCurrentPage - 1}" ${productCurrentPage <= 1 ? 'disabled' : ''}>Trước</button>
            ${Array.from({ length: totalPages }, (_, i) => i + 1).map(page => `
              <button class="btn btn-sm rounded-0 btn-page ${page === productCurrentPage ? 'btn-danger' : 'btn-outline-secondary'}" data-page="${page}">${page}</button>
            `).join('')}
            <button class="btn btn-sm btn-outline-secondary rounded-0 btn-page" data-page="${productCurrentPage + 1}" ${productCurrentPage >= totalPages ? 'disabled' : ''}>Sau</button>
          </div>
        ` : ''}
      </div>
    `);

    // Gắn sự kiện tìm kiếm & lọc
    const inputSearch = panel.querySelector('#input-prod-search');
    inputSearch?.addEventListener('input', debounce(function () {
      productSearch = this.value.trim();
      productCurrentPage = 1;
      renderProductsTab(panel);
    }, 300));

    panel.querySelector('#select-prod-cat')?.addEventListener('change', function () {
      productCatFilter = this.value;
      productCurrentPage = 1;
      renderProductsTab(panel);
    });

    panel.querySelector('#select-prod-stock')?.addEventListener('change', function () {
      productStockFilter = this.value;
      productCurrentPage = 1;
      renderProductsTab(panel);
    });

    panel.querySelectorAll('.btn-page').forEach(btn => {
      btn.addEventListener('click', function () {
        const p = Number(this.getAttribute('data-page'));
        if (p >= 1 && p <= totalPages) {
          productCurrentPage = p;
          renderProductsTab(panel);
        }
      });
    });

    panel.getElementById('btn-add-product')?.addEventListener('click', () => openProductModal(null));

    panel.querySelectorAll('.btn-edit-prod').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = Number(this.getAttribute('data-id'));
        const p = products.find(item => item.id === id);
        if (p) openProductModal(p);
      });
    });

    panel.querySelectorAll('.btn-delete-prod').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = Number(this.getAttribute('data-id'));
        const p = products.find(item => item.id === id);
        if (!p) return;
        if (confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${p.name}"?`)) {
          const updated = products.filter(item => item.id !== id);
          saveProducts(updated);
          showToast(`Đã xóa sản phẩm "${p.name}"!`, 'danger');
          renderProductsTab(panel);
        }
      });
    });

    panel.getElementById('btn-reset-default-products')?.addEventListener('click', function () {
      if (confirm('Khôi phục danh sách sản phẩm về mặc định ban đầu? Các thay đổi trước đó sẽ bị ghi đè.')) {
        localStorage.removeItem('hb_custom_products');
        showToast('Đã khôi phục dữ liệu sản phẩm mặc định!', 'success');
        renderProductsTab(panel);
      }
    });
  }

  // Mở modal Thêm/Sửa Sản phẩm
  function openProductModal(product) {
    editingProduct = product;
    const modalEl = document.getElementById('modal-product');
    if (!modalEl) return;
    const titleEl = document.getElementById('modal-product-title');
    const form = document.getElementById('form-product-modal');
    const catSelect = document.getElementById('modal-product-cat-select');

    // Nạp danh mục vào select
    const categories = getCategories();
    catSelect.innerHTML = categories.map(c => `
      <option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>
    `).join('');

    if (product) {
      titleEl.textContent = 'Chỉnh Sửa Sản Phẩm (ID: ' + product.id + ')';
      form.name.value = product.name || '';
      form.sku.value = product.sku || '';
      form.category.value = product.category || categories[0]?.name || '';
      form.brand.value = product.brand || '';
      form.price.value = product.price || 0;
      form.originalPrice.value = product.originalPrice || '';
      form.capacity.value = product.capacity || '';
      form.image.value = product.image || product.thumbnail || '';
      form.description.value = product.description || '';
      if (product.inStock === false) {
        document.getElementById('stock-no').checked = true;
      } else {
        document.getElementById('stock-yes').checked = true;
      }
    } else {
      titleEl.textContent = 'Thêm Sản Phẩm Mới';
      form.reset();
      form.sku.value = 'HBS-' + Math.floor(1000 + Math.random() * 9000);
      document.getElementById('stock-yes').checked = true;
    }

    const bsModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    bsModal.show();

    form.onsubmit = function (e) {
      e.preventDefault();
      const products = getProducts();

      const newProd = {
        name: form.name.value.trim(),
        sku: form.sku.value.trim(),
        category: form.category.value,
        brand: form.brand.value.trim(),
        price: Number(form.price.value) || 0,
        originalPrice: Number(form.originalPrice.value) || 0,
        capacity: form.capacity.value.trim(),
        image: form.image.value.trim() || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80&auto=format&fit=crop',
        thumbnail: form.image.value.trim() || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80&auto=format&fit=crop',
        inStock: document.getElementById('stock-yes').checked,
        description: form.description.value.trim()
      };

      if (editingProduct) {
        const idx = products.findIndex(p => p.id === editingProduct.id);
        if (idx > -1) {
          products[idx] = Object.assign({}, products[idx], newProd);
          saveProducts(products);
          showToast(`Đã cập nhật sản phẩm "${newProd.name}"!`, 'success');
        }
      } else {
        newProd.id = Date.now();
        newProd.slug = toSlug(newProd.name);
        newProd.rating = 5.0;
        newProd.reviewCount = 0;
        products.unshift(newProd);
        saveProducts(products);
        showToast(`Đã thêm sản phẩm mới thành công!`, 'success');
      }

      bsModal.hide();
      renderApp();
    };
  }

  // --------------------------------------------------------------------------
  // TAB 3: QUẢN LÝ LOẠI SẢN PHẨM (CATEGORIES)
  // --------------------------------------------------------------------------
  function renderCategoriesTab(panel) {
    const categories = getCategories();
    const products = getProducts();

    setHTML(panel, `
      <div>
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2 border-bottom">
          <div>
            <h5 class="fw-bold mb-1">Quản Lý Loại Sản Phẩm</h5>
            <p class="text-secondary small mb-0">Các nhóm danh mục sản phẩm phục vụ phân loại trên website.</p>
          </div>
          <button id="btn-add-category" class="btn btn-sm btn-danger rounded-0 d-flex align-items-center gap-1">
            ${icon('Plus', 14)} Thêm Loại Sản Phẩm Mới
          </button>
        </div>

        <div class="mb-3 small text-secondary">
          Tổng cộng: <strong>${categories.length}</strong> loại sản phẩm
        </div>

        <!-- BẢNG LOẠI SẢN PHẨM -->
        <div class="table-responsive">
          <table class="table table-bordered table-hover align-middle rounded-0 mb-0 small">
            <thead class="table-light">
              <tr>
                <th class="py-2 text-center" style="width: 60px;">Mã</th>
                <th class="py-2" style="width: 200px;">Tên loại sản phẩm</th>
                <th class="py-2" style="width: 180px;">Slug đường dẫn</th>
                <th class="py-2 text-center" style="width: 120px;">Số sản phẩm</th>
                <th class="py-2">Mô tả</th>
                <th class="py-2 text-center" style="width: 130px;">Hành động</th>
              </tr>
            </thead>
            <tbody>
              ${categories.map((c, idx) => {
                const count = products.filter(p => (p.category || '') === c.name).length;
                return `
                  <tr>
                    <td class="text-center fw-bold text-secondary">#${c.id || idx + 1}</td>
                    <td class="fw-bold text-dark">${escapeHtml(c.name)}</td>
                    <td><code class="text-danger">${escapeHtml(c.slug || '')}</code></td>
                    <td class="text-center">
                      <span class="badge bg-secondary-subtle text-dark border rounded-0">${count} SP</span>
                    </td>
                    <td class="text-secondary" style="font-size: 12px;">${escapeHtml(c.description || 'Không có mô tả')}</td>
                    <td class="text-center">
                      <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-dark rounded-0 px-2 btn-edit-cat" data-id="${c.id}" title="Sửa">
                          ${icon('Edit', 13)} Sửa
                        </button>
                        <button class="btn btn-outline-danger rounded-0 px-2 btn-delete-cat" data-id="${c.id}" title="Xóa">
                          ${icon('Trash2', 13)} Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `);

    panel.getElementById('btn-add-category')?.addEventListener('click', () => openCategoryModal(null));

    panel.querySelectorAll('.btn-edit-cat').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = Number(this.getAttribute('data-id'));
        const cat = categories.find(c => c.id === id);
        if (cat) openCategoryModal(cat);
      });
    });

    panel.querySelectorAll('.btn-delete-cat').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = Number(this.getAttribute('data-id'));
        const cat = categories.find(c => c.id === id);
        if (!cat) return;
        if (confirm(`Bạn có chắc muốn xóa loại sản phẩm "${cat.name}"?`)) {
          const updated = categories.filter(c => c.id !== id);
          saveCategories(updated);
          showToast(`Đã xóa loại sản phẩm "${cat.name}"!`, 'danger');
          renderCategoriesTab(panel);
        }
      });
    });
  }

  function openCategoryModal(cat) {
    editingCategory = cat;
    const modalEl = document.getElementById('modal-category');
    if (!modalEl) return;
    const titleEl = document.getElementById('modal-category-title');
    const form = document.getElementById('form-category-modal');

    if (cat) {
      titleEl.textContent = 'Chỉnh Sửa Loại Sản Phẩm: ' + cat.name;
      form.name.value = cat.name || '';
      form.slug.value = cat.slug || '';
      form.description.value = cat.description || '';
    } else {
      titleEl.textContent = 'Thêm Loại Sản Phẩm Mới';
      form.reset();
    }

    const bsModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    bsModal.show();

    form.onsubmit = function (e) {
      e.preventDefault();
      const categories = getCategories();
      const newCat = {
        name: form.name.value.trim(),
        slug: form.slug.value.trim(),
        description: form.description.value.trim()
      };

      if (editingCategory) {
        const idx = categories.findIndex(c => c.id === editingCategory.id);
        if (idx > -1) {
          categories[idx] = Object.assign({}, categories[idx], newCat);
          saveCategories(categories);
          showToast(`Đã cập nhật loại sản phẩm "${newCat.name}"!`, 'success');
        }
      } else {
        newCat.id = Date.now();
        categories.push(newCat);
        saveCategories(categories);
        showToast(`Đã thêm loại sản phẩm mới thành công!`, 'success');
      }

      bsModal.hide();
      renderApp();
    };
  }

  // --------------------------------------------------------------------------
  // TAB 4: QUẢN LÝ ĐƠN HÀNG (ORDERS)
  // --------------------------------------------------------------------------
  function renderOrdersTab(panel) {
    const orders = getOrders();

    // Lọc theo trạng thái và tìm kiếm
    let filtered = orders.filter(o => {
      if (orderStatusFilter !== 'all') {
        if (orderStatusFilter === 'pending' && o.status !== 'pending' && o.status !== 'processing') return false;
        if (orderStatusFilter === 'shipping' && o.status !== 'shipping') return false;
        if (orderStatusFilter === 'delivered' && o.status !== 'delivered') return false;
        if (orderStatusFilter === 'cancelled' && o.status !== 'cancelled') return false;
      }
      if (orderSearch) {
        const q = orderSearch.toLowerCase();
        const matchId = (o.id || '').toLowerCase().includes(q);
        const matchName = (o.customerName || '').toLowerCase().includes(q);
        const matchPhone = (o.phone || '').toLowerCase().includes(q);
        if (!matchId && !matchName && !matchPhone) return false;
      }
      return true;
    });

    const pendingCount = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;
    const shippingCount = orders.filter(o => o.status === 'shipping').length;
    const deliveredCount = orders.filter(o => o.status === 'delivered').length;
    const cancelledCount = orders.filter(o => o.status === 'cancelled').length;

    setHTML(panel, `
      <div>
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2 border-bottom">
          <div>
            <h5 class="fw-bold mb-1">Quản Lý Đơn Hàng</h5>
            <p class="text-secondary small mb-0">Theo dõi, duyệt đơn và cập nhật trạng thái vận chuyển cho khách hàng.</p>
          </div>
          <button id="btn-reset-default-orders" class="btn btn-sm btn-outline-secondary rounded-0">
            Tạo Lại Dữ Liệu Đơn Mẫu
          </button>
        </div>

        <!-- TABS LỌC TRẠNG THÁI KIỂU TMĐT VUÔNG VẮN -->
        <div class="d-flex flex-wrap gap-1 border-bottom mb-3">
          <button data-order-status="all" class="btn btn-sm rounded-0 border-bottom-0 py-2 px-3 fw-semibold ${orderStatusFilter === 'all' ? 'btn-danger text-white' : 'btn-light text-secondary'}">
            Tất Cả (${orders.length})
          </button>
          <button data-order-status="pending" class="btn btn-sm rounded-0 border-bottom-0 py-2 px-3 fw-semibold ${orderStatusFilter === 'pending' ? 'btn-danger text-white' : 'btn-light text-secondary'}">
            Chờ Xác Nhận (${pendingCount})
          </button>
          <button data-order-status="shipping" class="btn btn-sm rounded-0 border-bottom-0 py-2 px-3 fw-semibold ${orderStatusFilter === 'shipping' ? 'btn-danger text-white' : 'btn-light text-secondary'}">
            Đang Giao Hàng (${shippingCount})
          </button>
          <button data-order-status="delivered" class="btn btn-sm rounded-0 border-bottom-0 py-2 px-3 fw-semibold ${orderStatusFilter === 'delivered' ? 'btn-danger text-white' : 'btn-light text-secondary'}">
            Đã Hoàn Thành (${deliveredCount})
          </button>
          <button data-order-status="cancelled" class="btn btn-sm rounded-0 border-bottom-0 py-2 px-3 fw-semibold ${orderStatusFilter === 'cancelled' ? 'btn-danger text-white' : 'btn-light text-secondary'}">
            Đã Hủy (${cancelledCount})
          </button>
        </div>

        <!-- TÌM KIẾM ĐƠN HÀNG -->
        <div class="row g-2 mb-3">
          <div class="col-12 col-md-6">
            <div class="input-group input-group-sm">
              <span class="input-group-text rounded-0 bg-white border-end-0">${icon('Search', 14)}</span>
              <input type="text" id="input-order-search" class="form-control rounded-0 border-start-0" placeholder="Tìm theo Mã đơn (vd: HBC-82914), Tên hoặc Số điện thoại..." value="${escapeHtml(orderSearch)}" />
            </div>
          </div>
        </div>

        <!-- BẢNG DANH SÁCH ĐƠN HÀNG -->
        <div class="table-responsive">
          <table class="table table-bordered table-hover align-middle rounded-0 mb-0 small">
            <thead class="table-light">
              <tr>
                <th class="py-2" style="width: 110px;">Mã đơn</th>
                <th class="py-2">Khách hàng & SĐT</th>
                <th class="py-2" style="width: 140px;">Ngày đặt</th>
                <th class="py-2 text-center" style="width: 80px;">Món</th>
                <th class="py-2 text-end" style="width: 120px;">Tổng tiền</th>
                <th class="py-2" style="width: 150px;">Thanh toán</th>
                <th class="py-2 text-center" style="width: 170px;">Trạng thái đơn</th>
                <th class="py-2 text-center" style="width: 120px;">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `
                <tr><td colspan="8" class="text-center py-4 text-secondary">Không có đơn hàng nào trong mục này</td></tr>
              ` : filtered.map(o => {
                const itemCount = (o.items || []).reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);
                return `
                  <tr>
                    <td>
                      <a href="javascript:void(0)" class="fw-bold text-danger text-decoration-none btn-view-order-link" data-id="${o.id}">
                        ${escapeHtml(o.id)}
                      </a>
                    </td>
                    <td>
                      <div class="fw-semibold text-dark">${escapeHtml(o.customerName || 'Khách vãng lai')}</div>
                      <div class="text-secondary" style="font-size: 11px;">${escapeHtml(o.phone || '')}</div>
                    </td>
                    <td class="text-secondary" style="font-size: 12px;">${escapeHtml(o.date || '')}</td>
                    <td class="text-center fw-medium">${itemCount}</td>
                    <td class="text-end fw-bold text-danger">${formatVND(o.total)} đ</td>
                    <td class="small text-secondary" style="font-size: 11px;">${escapeHtml(o.paymentMethod || 'COD')}</td>
                    <td class="text-center">
                      <select class="form-select form-select-sm rounded-0 select-order-status" data-id="${o.id}" style="font-size: 12px;">
                        <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Chờ xác nhận</option>
                        <option value="processing" ${o.status === 'processing' ? 'selected' : ''}>Chuẩn bị hàng</option>
                        <option value="shipping" ${o.status === 'shipping' ? 'selected' : ''}>Đang giao hàng</option>
                        <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>Đã hoàn thành</option>
                        <option value="cancelled" ${o.status === 'cancelled' ? 'selected' : ''}>Đã hủy</option>
                      </select>
                    </td>
                    <td class="text-center">
                      <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-dark rounded-0 px-2 btn-view-order-btn" data-id="${o.id}" title="Xem chi tiết">
                          ${icon('Eye', 13)} Xem
                        </button>
                        <button class="btn btn-outline-danger rounded-0 px-2 btn-delete-order-btn" data-id="${o.id}" title="Xóa">
                          ${icon('Trash2', 13)}
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `);

    // Tab lọc trạng thái
    panel.querySelectorAll('[data-order-status]').forEach(btn => {
      btn.addEventListener('click', function () {
        orderStatusFilter = this.getAttribute('data-order-status');
        renderOrdersTab(panel);
      });
    });

    // Tìm kiếm đơn hàng
    panel.querySelector('#input-order-search')?.addEventListener('input', debounce(function () {
      orderSearch = this.value.trim();
      renderOrdersTab(panel);
    }, 300));

    // Đổi trạng thái trực tiếp
    panel.querySelectorAll('.select-order-status').forEach(sel => {
      sel.addEventListener('change', function () {
        const id = this.getAttribute('data-id');
        const st = this.value;
        updateOrderStatus(id, st);
      });
    });

    // Xem chi tiết đơn hàng
    panel.querySelectorAll('.btn-view-order-btn, .btn-view-order-link').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = this.getAttribute('data-id');
        openOrderDetailModal(id);
      });
    });

    // Xóa đơn hàng
    panel.querySelectorAll('.btn-delete-order-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = this.getAttribute('data-id');
        if (confirm(`Bạn có chắc muốn xóa đơn hàng ${id}?`)) {
          const list = orders.filter(o => o.id !== id);
          saveOrders(list);
          showToast(`Đã xóa đơn hàng ${id}!`, 'danger');
          renderOrdersTab(panel);
        }
      });
    });

    panel.getElementById('btn-reset-default-orders')?.addEventListener('click', function () {
      if (confirm('Tạo lại danh sách đơn hàng mẫu mặc định?')) {
        localStorage.removeItem('all_placed_orders');
        showToast('Đã tạo lại danh sách đơn hàng mẫu!', 'success');
        renderOrdersTab(panel);
      }
    });
  }

  // Modal Chi tiết Đơn hàng
  function openOrderDetailModal(orderId) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const modalEl = document.getElementById('modal-order-detail');
    const content = document.getElementById('modal-order-content');
    if (!modalEl || !content) return;

    setHTML(content, `
      <div class="modal-header rounded-0 bg-light py-2 px-3 border-bottom d-flex justify-content-between align-items-center">
        <h6 class="modal-title fw-bold text-dark mb-0">Chi Tiết Đơn Hàng: ${escapeHtml(order.id)}</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body p-3">
        <!-- THÔNG TIN CHUNG VỀ ĐƠN HÀNG -->
        <div class="row g-3 mb-3">
          <div class="col-12 col-md-6">
            <div class="border rounded-0 p-3 bg-light h-100 small">
              <div class="fw-bold text-dark mb-2 text-uppercase" style="font-size: 11px;">Thông Tin Khách Hàng</div>
              <div>• <strong>Người nhận:</strong> ${escapeHtml(order.customerName || 'Khách hàng')}</div>
              <div>• <strong>Số điện thoại:</strong> ${escapeHtml(order.phone || 'Chưa cung cấp')}</div>
              <div>• <strong>Email:</strong> ${escapeHtml(order.email || 'Không có')}</div>
              <div>• <strong>Địa chỉ nhận hàng:</strong> ${escapeHtml(order.shippingAddress || 'Nhận tại cửa hàng')}</div>
              ${order.note ? `<div class="text-danger mt-1">• <strong>Ghi chú:</strong> ${escapeHtml(order.note)}</div>` : ''}
            </div>
          </div>
          <div class="col-12 col-md-6">
            <div class="border rounded-0 p-3 bg-light h-100 small">
              <div class="fw-bold text-dark mb-2 text-uppercase" style="font-size: 11px;">Thông Tin Vận Chuyển & Thanh Toán</div>
              <div>• <strong>Ngày đặt:</strong> ${escapeHtml(order.date || '')}</div>
              <div>• <strong>Thanh toán:</strong> ${escapeHtml(order.paymentMethod || 'COD')}</div>
              <div>• <strong>Phương thức ship:</strong> ${escapeHtml(order.shippingMethod || 'Giao hàng tiêu chuẩn')}</div>
              <div class="mt-2 d-flex align-items-center gap-2">
                <strong>Trạng thái:</strong>
                <select id="modal-change-status" class="form-select form-select-sm rounded-0 w-auto" style="font-size: 12px;">
                  <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Chờ xác nhận</option>
                  <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Chuẩn bị hàng</option>
                  <option value="shipping" ${order.status === 'shipping' ? 'selected' : ''}>Đang giao hàng</option>
                  <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Đã hoàn thành</option>
                  <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Đã hủy</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- BẢNG CÁC SẢN PHẨM TRONG ĐƠN -->
        <div class="fw-bold text-dark small mb-2 text-uppercase" style="font-size: 11px;">Danh Sách Mặt Hàng</div>
        <div class="table-responsive border rounded-0 mb-3">
          <table class="table table-sm table-bordered align-middle mb-0 small">
            <thead class="table-light">
              <tr>
                <th class="py-2 text-center" style="width: 50px;">Ảnh</th>
                <th class="py-2">Sản phẩm</th>
                <th class="py-2 text-end" style="width: 110px;">Đơn giá</th>
                <th class="py-2 text-center" style="width: 70px;">SL</th>
                <th class="py-2 text-end" style="width: 120px;">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              ${(order.items || []).map(item => `
                <tr>
                  <td class="p-1 text-center">
                    <img src="${getImageUrl(item.image)}" alt="item" class="border" style="width: 36px; height: 36px; object-fit: cover;" onerror="imgFallback(this)" />
                  </td>
                  <td>
                    <div class="fw-semibold text-dark">${escapeHtml(item.name)}</div>
                    ${item.size ? `<div class="text-secondary" style="font-size: 11px;">Phân loại: ${escapeHtml(item.size)}</div>` : ''}
                  </td>
                  <td class="text-end">${formatVND(item.price)} đ</td>
                  <td class="text-center fw-bold">${item.quantity}</td>
                  <td class="text-end fw-bold text-danger">${formatVND(item.price * item.quantity)} đ</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot class="table-light">
              <tr>
                <td colspan="4" class="text-end fw-bold">Tổng tiền thanh toán:</td>
                <td class="text-end fw-bold text-danger fs-6">${formatVND(order.total)} đ</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
      <div class="modal-footer rounded-0 bg-light py-2 px-3 border-top d-flex justify-content-between">
        <button type="button" class="btn btn-sm btn-outline-secondary rounded-0" onclick="window.print()">
          ${icon('Printer', 14)} In Đơn Hàng
        </button>
        <button type="button" class="btn btn-sm btn-dark rounded-0 px-4" data-bs-dismiss="modal">Đóng</button>
      </div>
    `);

    content.querySelector('#modal-change-status')?.addEventListener('change', function () {
      updateOrderStatus(order.id, this.value);
      renderOrdersTab(document.getElementById('admin-main-panel'));
    });

    const bsModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    bsModal.show();
  }

  function orderBadge(status) {
    switch (status) {
      case 'pending':
        return '<span class="badge bg-warning-subtle text-warning-emphasis border rounded-0">Chờ xác nhận</span>';
      case 'processing':
        return '<span class="badge bg-info-subtle text-info border rounded-0">Chuẩn bị hàng</span>';
      case 'shipping':
        return '<span class="badge bg-primary-subtle text-primary border rounded-0">Đang giao</span>';
      case 'delivered':
        return '<span class="badge bg-success-subtle text-success border rounded-0">Hoàn thành</span>';
      case 'cancelled':
        return '<span class="badge bg-danger-subtle text-danger border rounded-0">Đã hủy</span>';
      default:
        return '<span class="badge bg-secondary-subtle text-secondary border rounded-0">Đơn hàng</span>';
    }
  }

  function debounce(fn, ms) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  // Khởi chạy
  renderApp();
})();
