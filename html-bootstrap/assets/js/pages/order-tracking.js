/* ==========================================================================
   TRA CỨU ĐƠN HÀNG (order-tracking.html)
   - Chưa đăng nhập: tra cứu nhanh bằng mã đơn (GuestTracking)
   - Đã đăng nhập: danh sách đơn của tài khoản (UserTracking)
   ========================================================================== */
initLayout();

/* ---------- Dữ liệu mẫu ---------- */
function getDefaultOrders(name, phone) {
  name = name || 'Quý khách';
  phone = phone || '0359490221';
  return [
    {
      id: 'HBC-82914',
      date: '14/09/2026 - 10:30',
      status: 'shipping',
      statusText: 'Đang vận chuyển',
      total: 580000,
      customerName: name,
      phone: phone || '0359490221',
      shippingAddress: '140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP. HCM',
      paymentMethod: 'Thanh toán khi nhận hàng (COD)',
      items: [
        { id: 1, name: 'Son Kem Lì Mịn Mượt Môi Dưỡng Ẩm Hoàng Bảo', price: 290000, quantity: 2, image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&q=80&auto=format&fit=crop' }
      ]
    },
    {
      id: 'HBC-71822',
      date: '02/09/2026 - 15:45',
      status: 'delivered',
      statusText: 'Đã giao hàng thành công',
      total: 850000,
      customerName: name,
      phone: phone || '0359490221',
      shippingAddress: '140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP. HCM',
      paymentMethod: 'Chuyển khoản ngân hàng',
      items: [
        { id: 2, name: 'Tinh Chất Serum Phục Hồi Và Làm Sáng Da Căng Bóng', price: 450000, quantity: 1, image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80&auto=format&fit=crop' },
        { id: 3, name: 'Kem Chống Nắng Dịu Nhẹ Nâng Tone Kiềm Dầu SPF50+', price: 400000, quantity: 1, image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80&auto=format&fit=crop' }
      ]
    }
  ];
}

/* ---------- Nhãn trạng thái (OrderStatusBadge) ---------- */
function statusBadge(status) {
  switch (status) {
    case 'pending':
      return `<span class="d-inline-flex align-items-center hb-gap-1_5 hb-px-2_5 hb-py-1 hb-rounded hb-text-xs hb-font-medium hb-bg-amber-50 hb-text-amber-700 hb-border hb-border-amber-200">${icon('Clock', 13)} Chờ xác nhận</span>`;
    case 'processing':
      return `<span class="d-inline-flex align-items-center hb-gap-1_5 hb-px-2_5 hb-py-1 hb-rounded hb-text-xs hb-font-medium hb-bg-blue-50 hb-text-blue-700 hb-border hb-border-blue-200">${icon('Package', 13)} Đang chuẩn bị hàng</span>`;
    case 'shipping':
      return `<span class="d-inline-flex align-items-center hb-gap-1_5 hb-px-2_5 hb-py-1 hb-rounded hb-text-xs hb-font-medium hb-bg-indigo-50 hb-text-indigo-700 hb-border hb-border-indigo-200">${icon('Truck', 13)} Đang vận chuyển</span>`;
    case 'delivered':
      return `<span class="d-inline-flex align-items-center hb-gap-1_5 hb-px-2_5 hb-py-1 hb-rounded hb-text-xs hb-font-medium hb-bg-emerald-50 hb-text-emerald-700 hb-border hb-border-emerald-200">${icon('CheckCircle2', 13)} Đã giao hàng</span>`;
    case 'cancelled':
      return `<span class="d-inline-flex align-items-center hb-gap-1_5 hb-px-2_5 hb-py-1 hb-rounded hb-text-xs hb-font-medium hb-bg-rose-50 hb-text-rose-700 hb-border hb-border-rose-200">${icon('AlertCircle', 13)} Đã hủy</span>`;
    default:
      return '';
  }
}

const root = document.getElementById('tracking-root');

/* ======================================================================
   KHÁCH (chưa đăng nhập)
   ====================================================================== */
function renderGuest() {
  setHTML(root, `
    <div class="hb-space-y-6">
      <div class="hb-bg-white hb-border hb-border-gray-200 hb-rounded-lg hb-p-6 hb-md-p-8 hb-shadow-sm">
        <div class="hb-max-w-2xl">
          <div class="d-inline-flex align-items-center hb-gap-1_5 hb-px-2_5 hb-py-1 hb-rounded hb-text-xs hb-font-semibold text-uppercase hb-tracking-wide hb-bg-rose-50 hb-text-rose-600 hb-border hb-border-rose-200 hb-mb-3">
            ${icon('ShoppingBag', 13)} Theo dõi đơn hàng
          </div>
          <h2 class="hb-text-xl hb-md-text-2xl fw-bold hb-text-gray-900 hb-mb-2">Mua sắm để theo dõi</h2>
          <p class="hb-text-gray-600 hb-text-sm hb-leading-relaxed hb-mb-6">
            Bạn chưa đăng nhập vào hệ thống. Đăng nhập tài khoản giúp bạn dễ dàng theo dõi chi tiết quá trình giao hàng, kiểm tra lịch sử đặt hàng và quản lý thông tin thuận tiện hơn.
          </p>
          <div class="d-flex flex-wrap align-items-center hb-gap-3">
            <a href="${url('/login')}" class="d-inline-flex align-items-center justify-content-center gap-2 hb-px-6 hb-py-2_5 hb-rounded-md hb-bg-rose-500 hb-hover-bg-rose-600 text-white hb-font-semibold hb-text-sm hb-transition-colors hb-shadow-sm">
              ${icon('LogIn', 16)} Đăng Nhập
            </a>
            <a href="${url('/products')}" class="d-inline-flex align-items-center justify-content-center gap-2 hb-px-6 hb-py-2_5 hb-rounded-md hb-bg-white hb-hover-bg-gray-50 hb-text-gray-700 hb-border hb-border-gray-300 hb-font-semibold hb-text-sm hb-transition-colors hb-shadow-sm">
              ${icon('ShoppingBag', 16)} Mua Sắm Ngay
            </a>
          </div>
        </div>
      </div>

      <div class="hb-bg-white hb-border hb-border-gray-200 hb-rounded-lg hb-p-6 hb-md-p-8 hb-shadow-sm">
        <div class="hb-border-b hb-border-gray-100 pb-3 hb-mb-6">
          <h3 class="hb-text-base hb-md-text-lg fw-bold hb-text-gray-900">Hoặc tra cứu nhanh bằng mã đơn hàng</h3>
          <p class="hb-text-gray-500 hb-text-xs hb-md-text-sm hb-mt-0_5">Dành cho khách hàng chưa đăng nhập hoặc đặt hàng nhanh</p>
        </div>

        <form id="guest-search" class="hb-space-y-4">
          <div class="d-grid hb-grid-cols-1 hb-md-grid-cols-2 gap-3">
            <div>
              <label class="d-block hb-text-xs fw-semibold hb-text-gray-700 text-uppercase hb-mb-1_5">Mã đơn hàng <span class="hb-text-rose-500">*</span></label>
              <div class="position-relative">
                <input type="text" name="code" placeholder="VD: HBC-82914" class="w-100 hb-pl-3_5 hb-pr-10 hb-py-2_5 hb-rounded-md hb-border hb-border-gray-300 hb-focus-outline-none hb-focus-border-rose-500 hb-focus-ring-1 hb-focus-ring-rose-500 hb-text-sm text-uppercase hb-transition-colors" required>
                ${icon('Search', 16, 'position-absolute hb-right-3 hb-top-1-2 hb--translate-y-1-2 hb-text-gray-400')}
              </div>
            </div>
            <div>
              <label class="d-block hb-text-xs fw-semibold hb-text-gray-700 text-uppercase hb-mb-1_5">Số điện thoại nhận hàng</label>
              <div class="position-relative">
                <input type="tel" name="phone" placeholder="VD: 0359490221" class="w-100 hb-pl-3_5 hb-pr-10 hb-py-2_5 hb-rounded-md hb-border hb-border-gray-300 hb-focus-outline-none hb-focus-border-rose-500 hb-focus-ring-1 hb-focus-ring-rose-500 hb-text-sm hb-transition-colors">
                ${icon('Phone', 16, 'position-absolute hb-right-3 hb-top-1-2 hb--translate-y-1-2 hb-text-gray-400')}
              </div>
            </div>
          </div>
          <div class="pt-1">
            <button type="submit" class="d-inline-flex align-items-center justify-content-center gap-2 hb-px-6 hb-py-2_5 hb-rounded-md hb-bg-gray-900 hb-hover-bg-black text-white fw-semibold hb-text-sm hb-transition-colors">
              ${icon('Search', 15)} Tra Cứu Đơn Hàng
            </button>
          </div>
        </form>

        <div id="guest-result" style="display: contents"></div>
      </div>
    </div>`);

  const form = root.querySelector('#guest-search');
  const result = root.querySelector('#guest-result');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    result.innerHTML = '';
    const cleanCode = form.code.value.trim().toUpperCase();
    const cleanPhone = form.phone.value.trim();
    if (!cleanCode) { showGuestError(result, 'Vui lòng nhập mã đơn hàng.'); return; }

    const sampleGuestOrders = getDefaultOrders('Nguyễn Văn A', cleanPhone || '0987654321').concat([{
      id: 'HBC-99999',
      date: '15/09/2026 - 09:15',
      status: 'processing',
      statusText: 'Đang chuẩn bị hàng',
      total: 350000,
      customerName: 'Khách hàng',
      phone: cleanPhone || '0901234567',
      shippingAddress: 'Tân Bình, TP. Hồ Chí Minh',
      paymentMethod: 'COD',
      items: [{ id: 4, name: 'Nước Hoa Hồng Cân Bằng Cấp Ẩm Chuyên Sâu', price: 350000, quantity: 1, image: 'https://images.unsplash.com/photo-1608248597359-593645b23d53?w=400&q=80&auto=format&fit=crop' }]
    }]);

    const found = sampleGuestOrders.find(o =>
      o.id.toUpperCase() === cleanCode || o.id.replace('HBC-', '') === cleanCode.replace('HBC-', ''));
    if (found) showGuestOrder(result, found);
    else showGuestError(result, `Không tìm thấy đơn hàng "${cleanCode}". Vui lòng kiểm tra lại mã hoặc số điện thoại.`);
  });
}

function showGuestError(el, message) {
  setHTML(el, `
    <div class="hb-mt-6 p-3 hb-rounded-md hb-bg-rose-50 hb-border hb-border-rose-200 hb-text-rose-700 hb-text-sm d-flex align-items-start hb-gap-3">
      ${icon('AlertCircle', 18, 'flex-shrink-0 hb-mt-0_5 hb-text-rose-500')}
      <div>
        <p class="fw-semibold">${escapeHtml(message)}</p>
        <p class="hb-text-xs hb-text-gray-600 hb-mt-1">Cần hỗ trợ? Vui lòng liên hệ hotline: <a href="tel:0359490221" class="fw-semibold hb-text-rose-600 text-decoration-underline">0359 490 221</a></p>
      </div>
    </div>`);
}

function showGuestOrder(el, order) {
  setHTML(el, `
    <div class="hb-mt-6 hb-border hb-border-gray-200 hb-rounded-md hb-p-5 hb-bg-gray-50-50">
      <div class="d-flex flex-wrap align-items-center justify-content-between hb-gap-3 hb-border-b hb-border-gray-200 hb-pb-3 hb-mb-4">
        <div>
          <span class="hb-text-xs hb-text-gray-500 d-block">Mã đơn hàng</span>
          <strong class="hb-text-base hb-text-gray-900 fw-bold">${order.id}</strong>
        </div>
        ${statusBadge(order.status)}
      </div>
      <div class="d-grid hb-grid-cols-1 hb-md-grid-cols-3 hb-gap-3 hb-mb-4 hb-text-xs hb-text-gray-600">
        <p class="d-flex align-items-center hb-gap-1_5">${icon('Calendar', 14, 'hb-text-gray-400 flex-shrink-0')}<span>Ngày đặt: <strong>${order.date}</strong></span></p>
        <p class="d-flex align-items-center hb-gap-1_5">${icon('Phone', 14, 'hb-text-gray-400 flex-shrink-0')}<span>Số điện thoại: <strong>${escapeHtml(order.phone)}</strong></span></p>
        <p class="d-flex align-items-center hb-gap-1_5">${icon('MapPin', 14, 'hb-text-gray-400 flex-shrink-0')}<span class="text-truncate">Địa chỉ: <strong>${escapeHtml(order.shippingAddress)}</strong></span></p>
      </div>
      <div class="hb-border-t hb-border-gray-200 hb-pt-3">
        <h4 class="hb-text-xs fw-semibold text-uppercase hb-text-gray-500 hb-mb-2">Chi tiết sản phẩm</h4>
        <div class="hb-space-y-2">
          ${order.items.map(item => `
          <div class="d-flex align-items-center justify-content-between hb-gap-3 hb-py-1_5 hb-bg-white hb-p-2_5 hb-rounded hb-border hb-border-gray-200">
            <div class="d-flex align-items-center hb-gap-2_5 hb-min-w-0">
              ${item.image ? `<img src="${getImageUrl(item.image)}" alt="${escapeHtml(item.name)}" class="hb-w-10 hb-h-10 object-fit-cover hb-rounded hb-border hb-border-gray-200 flex-shrink-0 hb-bg-slate-50" onerror="imgFallback(this)">` : ''}
              <div class="text-truncate">
                <p class="hb-text-xs fw-semibold hb-text-gray-800 text-truncate">${escapeHtml(item.name)}</p>
                <span class="hb-text-11px hb-text-gray-500">Số lượng: x${item.quantity}</span>
              </div>
            </div>
            <span class="hb-text-xs fw-bold hb-text-gray-900 text-nowrap">${formatVND(item.price * item.quantity)}₫</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="hb-border-t hb-border-gray-200 hb-mt-4 hb-pt-3 d-flex justify-content-between align-items-center">
        <span class="hb-text-xs fw-semibold hb-text-gray-700">Tổng thanh toán:</span>
        <span class="hb-text-base fw-bold hb-text-rose-600">${formatVND(order.total)}₫</span>
      </div>
    </div>`);
}

/* ======================================================================
   THÀNH VIÊN (đã đăng nhập)
   ====================================================================== */
const USER_TABS = [
  { id: 'all', label: 'Tất cả đơn' },
  { id: 'pending', label: 'Chờ xác nhận' },
  { id: 'processing', label: 'Đang chuẩn bị' },
  { id: 'shipping', label: 'Đang vận chuyển' },
  { id: 'delivered', label: 'Đã hoàn thành' },
  { id: 'cancelled', label: 'Đã hủy' }
];

function renderUser(currentUser) {
  let activeTab = 'all';
  let orders;
  const saved = localStorage.getItem('orders_' + (currentUser.phone || currentUser.email || currentUser.id || 'default'));
  if (saved) {
    try { orders = JSON.parse(saved); } catch (e) { orders = getDefaultOrders(currentUser.name, currentUser.phone); }
  } else {
    orders = getDefaultOrders(currentUser.name, currentUser.phone);
  }

  function draw() {
    const filtered = orders.filter(o => activeTab === 'all' || o.status === activeTab);
    setHTML(root, `
      <div class="hb-space-y-6">
        <div class="hb-bg-white hb-border hb-border-gray-200 hb-rounded-lg hb-p-5 d-flex hb-flex-col hb-md-flex-row hb-items-start hb-md-items-center justify-content-between gap-3">
          <div>
            <span class="hb-text-xs hb-text-rose-600 hb-font-semibold text-uppercase hb-tracking-wider">Khách hàng thành viên</span>
            <h2 class="hb-text-xl fw-bold hb-text-gray-900 hb-mt-0_5">Xin chào, ${escapeHtml(currentUser.name || 'Quý khách')}!</h2>
            <p class="hb-text-gray-500 hb-text-xs hb-mt-0_5">Quản lý và tra cứu trạng thái đơn hàng của bạn</p>
          </div>
          <a href="${url('/products')}" class="d-inline-flex align-items-center hb-gap-1_5 px-3 py-2 hb-rounded-md hb-bg-rose-500 hb-hover-bg-rose-600 text-white hb-font-semibold hb-text-xs text-uppercase hb-tracking-wider hb-transition-colors hb-shadow-sm">
            ${icon('ShoppingBag', 14)} Mua Sắm Thêm
          </a>
        </div>

        <div class="d-flex align-items-center hb-gap-1_5 overflow-x-auto pb-1 hb-scrollbar-none hb-border-b hb-border-gray-200">
          ${USER_TABS.map(tab => `
          <button data-tab="${tab.id}" class="hb-px-3_5 hb-py-2 hb-rounded-md hb-text-xs hb-font-semibold text-nowrap hb-transition-colors ${activeTab === tab.id ? 'hb-bg-rose-500 hb-text-white hb-shadow-sm' : 'hb-text-gray-600 hb-hover-bg-gray-100 hb-hover-text-gray-900'}">
            ${tab.label}
          </button>`).join('')}
        </div>

        ${filtered.length === 0 ? `
        <div class="hb-bg-white hb-border hb-border-gray-200 hb-rounded-lg hb-p-10 text-center">
          <div class="hb-w-12 hb-h-12 hb-mx-auto hb-rounded-md hb-bg-gray-100 d-flex align-items-center justify-content-center hb-text-gray-400 hb-mb-3">
            ${icon('Package', 24)}
          </div>
          <h3 class="hb-text-base fw-bold hb-text-gray-800 hb-mb-1">Chưa có đơn hàng nào</h3>
          <p class="hb-text-gray-500 hb-text-xs hb-mb-4 hb-max-w-sm hb-mx-auto">
            Bạn hiện chưa có đơn hàng nào trong mục này. Hãy ghé xem các sản phẩm mỹ phẩm chính hãng của chúng tôi!
          </p>
          <a href="${url('/products')}" class="d-inline-flex align-items-center hb-gap-1_5 px-3 py-2 hb-rounded-md hb-bg-rose-500 hb-hover-bg-rose-600 text-white hb-font-semibold hb-text-xs text-uppercase hb-tracking-wider hb-transition-colors">
            Khám Phá Sản Phẩm ${icon('ChevronRight', 14)}
          </a>
        </div>` : `
        <div class="hb-space-y-4">
          ${filtered.map(order => `
          <div class="hb-bg-white hb-border hb-border-gray-200 hb-rounded-lg overflow-hidden hb-shadow-sm">
            <div class="p-3 hb-bg-gray-50-70 hb-border-b hb-border-gray-200 d-flex flex-wrap align-items-center justify-content-between hb-gap-3">
              <div class="d-flex align-items-center hb-gap-2_5">
                <div class="hb-w-8 hb-h-8 hb-rounded-md hb-bg-rose-100 d-flex align-items-center justify-content-center hb-text-rose-600 fw-bold">
                  ${icon('Package', 16)}
                </div>
                <div>
                  <div class="d-flex align-items-center gap-2">
                    <span class="fw-bold hb-text-gray-900 hb-text-sm">${order.id}</span>
                    <span class="hb-text-xs hb-text-gray-300">|</span>
                    <span class="hb-text-xs hb-text-gray-500">${order.date}</span>
                  </div>
                  <span class="hb-text-11px hb-text-gray-500">PTTT: ${escapeHtml(order.paymentMethod)}</span>
                </div>
              </div>
              ${statusBadge(order.status)}
            </div>

            <div class="p-3 hb-divide-y hb-divide-gray-100">
              ${order.items.map(item => `
              <div class="hb-py-2_5 hb-first-pt-0 hb-last-pb-0 d-flex align-items-center hb-gap-3">
                ${item.image ? `<img src="${getImageUrl(item.image)}" alt="${escapeHtml(item.name)}" class="hb-w-12 hb-h-12 object-fit-cover hb-rounded hb-border hb-border-gray-200 flex-shrink-0 hb-bg-slate-50" onerror="imgFallback(this)">` : ''}
                <div class="hb-flex-1 hb-min-w-0">
                  <h4 class="fw-medium hb-text-gray-800 hb-text-xs hb-md-text-sm text-truncate">${escapeHtml(item.name)}</h4>
                  <p class="hb-text-11px hb-text-gray-500 hb-mt-0_5">Số lượng: x${item.quantity}</p>
                </div>
                <div class="text-end">
                  <p class="fw-semibold hb-text-gray-900 hb-text-xs hb-md-text-sm">${formatVND(item.price * item.quantity)}₫</p>
                </div>
              </div>`).join('')}
            </div>

            <div class="p-3 hb-bg-gray-50-40 hb-border-t hb-border-gray-100 d-flex hb-flex-col hb-sm-flex-row hb-items-start hb-sm-items-center justify-content-between hb-gap-3">
              <div class="hb-text-xs hb-text-gray-500 d-flex align-items-center hb-gap-1_5">
                ${icon('MapPin', 13, 'hb-text-gray-400 flex-shrink-0')}
                <span class="text-truncate hb-max-w-md">${escapeHtml(order.shippingAddress)}</span>
              </div>
              <div class="d-flex align-items-center hb-justify-between hb-sm-justify-end gap-3 hb-w-full hb-sm-w-auto">
                <div class="text-end">
                  <span class="hb-text-11px hb-text-gray-500 d-block">Tổng thanh toán:</span>
                  <span class="hb-text-base fw-bold hb-text-rose-600">${formatVND(order.total)}₫</span>
                </div>
                <a href="${url('/contact')}" class="hb-px-3 hb-py-1_5 hb-rounded-md hb-border hb-border-gray-300 hb-text-gray-700 hb-hover-bg-gray-50 hb-font-medium hb-text-xs hb-transition-colors">
                  Hỗ trợ
                </a>
              </div>
            </div>
          </div>`).join('')}
        </div>`}
      </div>`);

    root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', function () {
      activeTab = b.getAttribute('data-tab');
      draw();
    }));
  }
  draw();
}

/* ---------- Khởi tạo ---------- */
const currentUser = Auth.getUser();
if (currentUser) renderUser(currentUser);
else renderGuest();
