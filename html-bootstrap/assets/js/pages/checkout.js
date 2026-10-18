/* ==========================================================================
   THANH TOÁN (checkout.html) – 3 bước:
   1. Thông tin giao hàng  2. Vận chuyển & Thanh toán  3. Hoàn tất & mã QR
   ========================================================================== */
initLayout();

// Thông tin ngân hàng nhận thanh toán (chuẩn VietQR)
const BANK_CONFIG = {
  bankId: 'MB',
  bankName: 'MB Bank (Ngân hàng Quân Đội)',
  accountNo: '0359490221',
  accountName: 'NGUYEN HOANG BAO'
};

// Mã voucher có thể dùng
const AVAILABLE_VOUCHERS = [
  { code: 'MEGA30K', discount: 30000, minOrder: 299000, desc: 'Giảm 30.000₫ cho đơn từ 299K' },
  { code: 'BEAUTY50K', discount: 50000, minOrder: 499000, desc: 'Giảm 50.000₫ cho đơn từ 499K' },
  { code: 'VIP100K', discount: 100000, minOrder: 899000, desc: 'Giảm 100.000₫ cho đơn từ 899K' },
  { code: 'FREESHIP', discountType: 'shipping', minOrder: 199000, desc: 'Miễn phí giao hàng toàn quốc' }
];

const root = document.getElementById('checkout-root');

/* ---------- Trạng thái ---------- */
const state = {
  currentStep: 1,
  shippingInfo: { fullName: '', phone: '', email: '', province: 'Hồ Chí Minh', district: '', ward: '', address: '', note: '', saveInfo: true },
  formErrors: {},
  shippingMethod: 'standard',
  paymentMethod: 'qr_bank',
  voucherCode: '',
  appliedVoucher: null,
  voucherError: '',
  createdOrder: null,
  copiedField: null,
  isPaymentConfirmed: false
};

// Tự điền thông tin nếu đã đăng nhập
(function prefill() {
  try {
    const u = Auth.getUser();
    if (u) {
      const s = state.shippingInfo;
      s.fullName = u.name || u.fullName || s.fullName;
      s.phone = u.phone || u.phoneNumber || s.phone;
      s.email = u.email || s.email;
      s.address = u.address || s.address;
    }
  } catch (e) { console.error(e); }
})();

/* ---------- Tính tiền ---------- */
function totals() {
  const cart = Cart.items;
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const baseShippingFee = subtotal >= 500000 ? 0 : 30000;
  const shippingFee = state.shippingMethod === 'express' ? 50000 : baseShippingFee;
  let discountAmount = state.appliedVoucher ? state.appliedVoucher.discountAmount : 0;
  if (state.appliedVoucher && state.appliedVoucher.code === 'FREESHIP') discountAmount = shippingFee;
  const finalTotal = Math.max(0, subtotal + shippingFee - discountAmount);
  return { subtotal, baseShippingFee, shippingFee, discountAmount, finalTotal };
}

/* ---------- Voucher ---------- */
function applyVoucher(codeToApply) {
  const code = (codeToApply || state.voucherCode).trim().toUpperCase();
  state.voucherError = '';
  const { subtotal, shippingFee } = totals();
  if (!code) {
    state.voucherError = 'Vui lòng nhập mã giảm giá.';
  } else {
    const found = AVAILABLE_VOUCHERS.find(v => v.code === code);
    if (!found) {
      state.voucherError = 'Mã giảm giá không hợp lệ hoặc đã hết hạn.';
    } else if (subtotal < found.minOrder) {
      state.voucherError = `Đơn hàng cần tối thiểu ${formatVND(found.minOrder)}₫ để dùng mã này.`;
    } else {
      let discount = 0;
      if (found.code === 'FREESHIP') discount = shippingFee;
      else if (found.discount) discount = found.discount;
      state.appliedVoucher = { code: found.code, discountAmount: discount };
      state.voucherCode = found.code;
    }
  }
  renderSummary();
}
function removeVoucher() {
  state.appliedVoucher = null;
  state.voucherCode = '';
  state.voucherError = '';
  renderSummary();
}

/* ---------- Kiểm tra form bước 1 ---------- */
function validateStep1() {
  const s = state.shippingInfo;
  const errors = {};
  if (!s.fullName.trim()) errors.fullName = 'Vui lòng nhập họ và tên người nhận';
  const phoneClean = s.phone.trim().replace(/\s+/g, '');
  if (!phoneClean) errors.phone = 'Vui lòng nhập số điện thoại';
  else if (!/^(0[3|5|7|8|9])[0-9]{8}$/.test(phoneClean)) errors.phone = 'Số điện thoại không hợp lệ (cần 10 chữ số)';
  if (!s.province.trim()) errors.province = 'Vui lòng chọn hoặc nhập Tỉnh/Thành phố';
  if (!s.address.trim()) errors.address = 'Vui lòng nhập địa chỉ cụ thể (số nhà, tên đường)';
  state.formErrors = errors;
  return Object.keys(errors).length === 0;
}

function goToStep(step) {
  state.currentStep = step;
  render();
}

/* ---------- Đặt hàng ---------- */
function confirmOrder() {
  const cart = Cart.items;
  if (cart.length === 0) {
    alert('Giỏ hàng của bạn đang trống!');
    return;
  }
  const s = state.shippingInfo;
  const { subtotal, shippingFee, discountAmount, finalTotal } = totals();
  const orderId = 'HBC-' + Math.floor(10000 + Math.random() * 90000);
  const fullAddress = [s.address, s.ward, s.district, s.province].filter(Boolean).join(', ');
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const formattedDate = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} - ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const pm = state.paymentMethod;
  const paymentMethodText = pm === 'qr_bank'
    ? 'Chuyển khoản QR Ngân hàng (VietQR)'
    : pm === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Ví điện tử MoMo';

  const newOrder = {
    id: orderId,
    date: formattedDate,
    status: pm === 'qr_bank' ? 'pending' : 'processing',
    statusText: pm === 'qr_bank' ? 'Chờ thanh toán QR' : 'Đang chuẩn bị hàng',
    total: finalTotal,
    subtotal: subtotal,
    shippingFee: shippingFee,
    discountAmount: discountAmount,
    shippingAddress: fullAddress,
    phone: s.phone.trim(),
    customerName: s.fullName.trim(),
    email: s.email.trim(),
    note: s.note.trim(),
    paymentMethod: paymentMethodText,
    paymentCode: pm,
    shippingMethod: state.shippingMethod === 'express' ? 'Giao hàng hỏa tốc' : 'Giao hàng tiêu chuẩn',
    items: cart.map(item => ({
      id: item.id, name: item.name, price: item.price, quantity: item.quantity,
      size: item.size || 'Mặc định', image: item.image
    }))
  };

  // 1. Lưu vào danh sách đơn theo số điện thoại
  const phoneKey = 'orders_' + s.phone.trim();
  let existing = [];
  try { const saved = localStorage.getItem(phoneKey); if (saved) existing = JSON.parse(saved); } catch (e) { existing = []; }
  localStorage.setItem(phoneKey, JSON.stringify([newOrder].concat(existing)));
  // 2. Lưu vào danh sách tra cứu chung
  try {
    const all = JSON.parse(localStorage.getItem('all_placed_orders') || '[]');
    localStorage.setItem('all_placed_orders', JSON.stringify([newOrder].concat(all)));
  } catch (e) {
    localStorage.setItem('all_placed_orders', JSON.stringify([newOrder]));
  }

  state.createdOrder = newOrder;
  state.currentStep = 3;
  Cart.clear(); // Xóa giỏ hàng (sẽ tự render lại)
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function copyText(text, field, rerender) {
  navigator.clipboard.writeText(text);
  state.copiedField = field;
  rerender();
  setTimeout(() => { state.copiedField = null; rerender(); }, 2500);
}

/* ======================================================================
   GIAO DIỆN
   ====================================================================== */

/* ---------- Giỏ trống ---------- */
function emptyCartHTML() {
  return `
    <div class="min-vh-100 hb-bg-slate-50 d-flex align-items-center justify-content-center p-3">
      <div class="hb-max-w-md w-100 hb-bg-white hb-rounded-2xl hb-shadow-sm hb-border hb-border-slate-200 hb-p-8 text-center">
        <div class="hb-w-16 hb-h-16 hb-bg-rose-50 hb-text-rose-500 rounded-pill d-flex align-items-center justify-content-center hb-mx-auto hb-mb-4">
          ${icon('ShoppingBag', 32)}
        </div>
        <h2 class="hb-text-xl fw-bold hb-text-slate-800">Giỏ hàng của bạn đang trống</h2>
        <p class="hb-text-sm hb-text-slate-500 hb-mt-2 hb-mb-6">
          Hãy lựa chọn những sản phẩm mỹ phẩm yêu thích trước khi tiến hành thanh toán nhé!
        </p>
        <a href="${url('/products')}" class="d-inline-flex align-items-center justify-content-center gap-2 w-100 hb-py-3 hb-px-6 hb-rounded-xl hb-bg-rose-500 hb-hover-bg-rose-600 text-white hb-font-bold hb-text-sm hb-transition-colors hb-shadow-sm">
          Khám Phá Sản Phẩm Ngay ${icon('ChevronRight', 16)}
        </a>
      </div>
    </div>`;
}

/* ---------- Thanh bước (stepper) ---------- */
function stepperHTML() {
  const step = state.currentStep;
  return `
    <div class="hb-bg-white hb-border-b hb-border-slate-200 position-sticky top-0 hb-z-30 hb-shadow-xs">
      <div class="hb-container mx-auto hb-px-4 hb-sm-px-6 hb-lg-px-8 hb-max-w-6xl hb-py-4">
        <div class="d-flex hb-flex-col hb-md-flex-row hb-md-items-center justify-content-between gap-3">
          <div class="d-flex align-items-center hb-gap-3">
            <a href="${url('/')}" class="hb-text-lg hb-font-black hb-tracking-tight hb-text-rose-600">
              BEAUTY STORE
            </a>
            <span class="hb-text-slate-300">|</span>
            <span class="hb-text-sm fw-semibold hb-text-slate-700">Thanh Toán Đơn Hàng</span>
          </div>

          <div class="d-flex align-items-center hb-gap-2 hb-sm-gap-4 hb-text-xs hb-sm-text-sm fw-medium">
            <button type="button" data-step-nav="1" ${step === 3 ? 'disabled' : ''} class="d-flex align-items-center hb-gap-1_5 hb-transition-colors ${step === 1 ? 'hb-text-rose-600 fw-bold' : step > 1 ? 'hb-text-emerald-600 hb-cursor-pointer hb-hover-underline' : 'hb-text-slate-400'}">
              <span class="hb-w-6 hb-h-6 rounded-pill d-flex align-items-center justify-content-center hb-text-xs ${step > 1 ? 'hb-bg-emerald-100 hb-text-emerald-600' : step === 1 ? 'hb-bg-rose-600 hb-text-white fw-bold' : 'hb-bg-slate-200 hb-text-slate-600'}">
                ${step > 1 ? icon('Check', 14) : '1'}
              </span>
              <span class="hb-hidden hb-sm-inline">1. Thông tin giao hàng</span>
              <span class="hb-sm-hidden">Thông tin</span>
            </button>

            ${icon('ChevronRight', 14, 'hb-text-slate-300 flex-shrink-0')}

            <button type="button" data-step-nav="2" ${step === 3 || step < 2 ? 'disabled' : ''} class="d-flex align-items-center hb-gap-1_5 hb-transition-colors ${step === 2 ? 'hb-text-rose-600 fw-bold' : step > 2 ? 'hb-text-emerald-600' : 'hb-text-slate-400 hb-cursor-not-allowed'}">
              <span class="hb-w-6 hb-h-6 rounded-pill d-flex align-items-center justify-content-center hb-text-xs ${step > 2 ? 'hb-bg-emerald-100 hb-text-emerald-600' : step === 2 ? 'hb-bg-rose-600 hb-text-white fw-bold' : 'hb-bg-slate-200 hb-text-slate-500'}">
                ${step > 2 ? icon('Check', 14) : '2'}
              </span>
              <span class="hb-hidden hb-sm-inline">2. Vận chuyển &amp; Thanh toán</span>
              <span class="hb-sm-hidden">Thanh toán</span>
            </button>

            ${icon('ChevronRight', 14, 'hb-text-slate-300 flex-shrink-0')}

            <div class="d-flex align-items-center hb-gap-1_5 ${step === 3 ? 'hb-text-rose-600 fw-bold' : 'hb-text-slate-400'}">
              <span class="hb-w-6 hb-h-6 rounded-pill d-flex align-items-center justify-content-center hb-text-xs ${step === 3 ? 'hb-bg-rose-600 hb-text-white fw-bold' : 'hb-bg-slate-200 hb-text-slate-500'}">
                3
              </span>
              <span class="hb-hidden hb-sm-inline">3. Hoàn tất &amp; QR</span>
              <span class="hb-sm-hidden">Hoàn tất</span>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

/* ---------- Bước 1: Thông tin giao hàng ---------- */
const INPUT_ERR = cx('hb-border-rose-300 hb-bg-rose-50-30 hb-focus-border-rose-500');
const INPUT_OK = cx('hb-border-slate-200 hb-focus-border-rose-500');

function fieldError(name) {
  const msg = state.formErrors[name];
  return msg ? `<p data-error="${name}" class="hb-text-rose-500 hb-text-xs hb-mt-1">${msg}</p>` : '';
}

function step1HTML() {
  const s = state.shippingInfo;
  const e = state.formErrors;
  const provinces = [
    ['Hồ Chí Minh', 'TP. Hồ Chí Minh'], ['Hà Nội', 'Hà Nội'], ['Đà Nẵng', 'Đà Nẵng'], ['Cần Thơ', 'Cần Thơ'],
    ['Hải Phòng', 'Hải Phòng'], ['Bình Dương', 'Bình Dương'], ['Đồng Nai', 'Đồng Nai'], ['Khác', 'Tỉnh / Thành khác']
  ];
  return `
    <div class="hb-bg-white hb-rounded-2xl hb-p-6 hb-sm-p-8 hb-border hb-border-slate-200 hb-shadow-sm hb-duration-200">
      <div class="d-flex align-items-center justify-content-between pb-3 hb-mb-6 hb-border-b hb-border-slate-100">
        <div class="d-flex align-items-center hb-gap-2_5">
          <div class="p-2 hb-rounded-xl hb-bg-rose-50 hb-text-rose-600">
            ${icon('MapPin', 20)}
          </div>
          <div>
            <h2 class="hb-text-lg fw-bold hb-text-slate-900">Thông Tin Giao Hàng</h2>
            <p class="hb-text-xs hb-text-slate-500">Vui lòng điền địa chỉ để nhận hàng chính xác</p>
          </div>
        </div>
        <a href="${url('/')}" class="hb-text-xs hb-text-slate-500 hb-hover-text-rose-600 d-inline-flex align-items-center gap-1">
          ${icon('ArrowLeft', 14)} Quay lại trang chủ
        </a>
      </div>

      <form id="shipping-form" class="hb-space-y-4">
        <div class="d-grid hb-grid-cols-1 hb-sm-grid-cols-2 gap-3">
          <div>
            <label class="d-block hb-text-xs fw-semibold hb-text-slate-700 hb-mb-1_5">
              Họ và tên người nhận <span class="hb-text-rose-500">*</span>
            </label>
            <input type="text" name="fullName" placeholder="Nguyễn Văn A" value="${escapeHtml(s.fullName)}" class="w-100 hb-px-4 hb-py-2_5 hb-rounded-xl hb-border hb-text-sm hb-focus-outline-none hb-transition-colors ${e.fullName ? INPUT_ERR : INPUT_OK}">
            ${fieldError('fullName')}
          </div>

          <div>
            <label class="d-block hb-text-xs fw-semibold hb-text-slate-700 hb-mb-1_5">
              Số điện thoại <span class="hb-text-rose-500">*</span>
            </label>
            <input type="tel" name="phone" placeholder="0987654321" value="${escapeHtml(s.phone)}" class="w-100 hb-px-4 hb-py-2_5 hb-rounded-xl hb-border hb-text-sm hb-focus-outline-none hb-transition-colors ${e.phone ? INPUT_ERR : INPUT_OK}">
            ${fieldError('phone')}
          </div>
        </div>

        <div>
          <label class="d-block hb-text-xs fw-semibold hb-text-slate-700 hb-mb-1_5">
            Địa chỉ Email (Nhận thông báo hóa đơn)
          </label>
          <input type="email" name="email" placeholder="email@example.com" value="${escapeHtml(s.email)}" class="w-100 hb-px-4 hb-py-2_5 hb-rounded-xl hb-border hb-border-slate-200 hb-text-sm hb-focus-outline-none hb-focus-border-rose-500 hb-transition-colors">
        </div>

        <div class="d-grid hb-grid-cols-1 hb-sm-grid-cols-3 gap-3">
          <div>
            <label class="d-block hb-text-xs fw-semibold hb-text-slate-700 hb-mb-1_5">
              Tỉnh / Thành phố <span class="hb-text-rose-500">*</span>
            </label>
            <select name="province" class="w-100 hb-px-3 hb-py-2_5 hb-rounded-xl hb-border hb-border-slate-200 hb-text-sm hb-focus-outline-none hb-focus-border-rose-500 hb-bg-white">
              ${provinces.map(([v, l]) => `<option value="${v}" ${s.province === v ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="d-block hb-text-xs fw-semibold hb-text-slate-700 hb-mb-1_5">
              Quận / Huyện
            </label>
            <input type="text" name="district" placeholder="VD: Quận 1, Cầu Giấy..." value="${escapeHtml(s.district)}" class="w-100 hb-px-3 hb-py-2_5 hb-rounded-xl hb-border hb-border-slate-200 hb-text-sm hb-focus-outline-none hb-focus-border-rose-500">
          </div>

          <div>
            <label class="d-block hb-text-xs fw-semibold hb-text-slate-700 hb-mb-1_5">
              Phường / Xã
            </label>
            <input type="text" name="ward" placeholder="VD: Phường Bến Nghé..." value="${escapeHtml(s.ward)}" class="w-100 hb-px-3 hb-py-2_5 hb-rounded-xl hb-border hb-border-slate-200 hb-text-sm hb-focus-outline-none hb-focus-border-rose-500">
          </div>
        </div>

        <div>
          <label class="d-block hb-text-xs fw-semibold hb-text-slate-700 hb-mb-1_5">
            Địa chỉ cụ thể (Số nhà, tên đường, tòa nhà) <span class="hb-text-rose-500">*</span>
          </label>
          <input type="text" name="address" placeholder="Số 140 Lê Trọng Tấn, P. Tây Thạnh" value="${escapeHtml(s.address)}" class="w-100 hb-px-4 hb-py-2_5 hb-rounded-xl hb-border hb-text-sm hb-focus-outline-none hb-transition-colors ${e.address ? INPUT_ERR : INPUT_OK}">
          ${fieldError('address')}
        </div>

        <div>
          <label class="d-block hb-text-xs fw-semibold hb-text-slate-700 hb-mb-1_5">
            Ghi chú đơn hàng (Tùy chọn)
          </label>
          <textarea name="note" rows="2" placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao 15 phút..." class="w-100 hb-px-4 hb-py-2_5 hb-rounded-xl hb-border hb-border-slate-200 hb-text-sm hb-focus-outline-none hb-focus-border-rose-500 hb-transition-colors">${escapeHtml(s.note)}</textarea>
        </div>

        <div class="pt-2">
          <label class="d-inline-flex align-items-center gap-2 hb-cursor-pointer hb-text-xs hb-text-slate-600 user-select-none">
            <input type="checkbox" name="saveInfo" ${s.saveInfo ? 'checked' : ''} class="hb-rounded hb-border-slate-300 hb-text-rose-600 hb-focus-ring-rose-500 hb-w-4 hb-h-4">
            <span>Lưu thông tin giao hàng này cho những đơn đặt tiếp theo</span>
          </label>
        </div>

        <div class="pt-3 d-flex justify-content-end">
          <button type="submit" class="hb-w-full hb-sm-w-auto hb-px-8 hb-py-3_5 hb-rounded-xl hb-bg-rose-600 hb-hover-bg-rose-700 text-white hb-font-bold hb-text-sm hb-transition-all hb-shadow-md hb-hover-shadow-lg d-flex align-items-center justify-content-center gap-2 hb-cursor-pointer">
            Tiếp Tục: Chọn Phương Thức Thanh Toán ${icon('ChevronRight', 16)}
          </button>
        </div>
      </form>
    </div>`;
}

function bindStep1(el) {
  const form = el.querySelector('#shipping-form');
  form.addEventListener('input', function (ev) {
    const t = ev.target;
    if (!t.name) return;
    state.shippingInfo[t.name] = t.type === 'checkbox' ? t.checked : t.value;
    // Xóa lỗi của ô đang nhập
    if (state.formErrors[t.name]) {
      state.formErrors[t.name] = '';
      toggleClasses(t, INPUT_ERR, false);
      toggleClasses(t, INPUT_OK, true);
      const p = form.querySelector(`[data-error="${t.name}"]`);
      if (p) p.remove();
    }
  });
  form.addEventListener('change', function (ev) {
    const t = ev.target;
    if (t.name) state.shippingInfo[t.name] = t.type === 'checkbox' ? t.checked : t.value;
  });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (validateStep1()) {
      state.currentStep = 2;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      render();
    }
  });
}

/* ---------- Bước 2: Vận chuyển & Thanh toán ---------- */
const OPTION_ON = cx('hb-border-rose-500 hb-bg-rose-50-20 hb-shadow-xs');
const OPTION_OFF = cx('hb-border-slate-200 hb-hover-border-slate-300');

function step2HTML() {
  const { baseShippingFee } = totals();
  const sm = state.shippingMethod, pm = state.paymentMethod;
  return `
    <div class="hb-space-y-6 hb-duration-200">
      <div class="hb-bg-white hb-rounded-2xl hb-p-6 hb-sm-p-8 hb-border hb-border-slate-200 hb-shadow-sm">
        <div class="d-flex align-items-center hb-gap-2_5 pb-3 hb-mb-4 hb-border-b hb-border-slate-100">
          <div class="p-2 hb-rounded-xl hb-bg-blue-50 hb-text-blue-600">
            ${icon('Truck', 20)}
          </div>
          <div>
            <h2 class="hb-text-lg fw-bold hb-text-slate-900">1. Chọn Phương Thức Vận Chuyển</h2>
            <p class="hb-text-xs hb-text-slate-500">Đơn vị vận chuyển liên kết toàn quốc</p>
          </div>
        </div>

        <div class="d-grid hb-grid-cols-1 hb-sm-grid-cols-2 hb-gap-3_5">
          <div data-shipping="standard" class="p-3 hb-rounded-xl hb-border-2 hb-cursor-pointer hb-transition-all d-flex flex-column justify-content-between ${sm === 'standard' ? OPTION_ON : OPTION_OFF}">
            <div class="d-flex align-items-start justify-content-between gap-2">
              <div>
                <p class="fw-bold hb-text-sm hb-text-slate-900">Giao hàng Tiêu Chuẩn</p>
                <p class="hb-text-xs hb-text-slate-500 hb-mt-1">Nhận sau 2 - 3 ngày làm việc</p>
              </div>
              <input type="radio" ${sm === 'standard' ? 'checked' : ''} class="hb-mt-1 hb-text-rose-600 hb-focus-ring-rose-500">
            </div>
            <div class="hb-mt-4 pt-2 hb-border-t hb-border-slate-100 d-flex align-items-center justify-content-between hb-text-xs">
              <span class="hb-text-slate-500">Phí giao hàng:</span>
              <span class="fw-bold hb-text-slate-900">
                ${baseShippingFee === 0 ? `<span class="hb-text-emerald-600 fw-bold">MIỄN PHÍ</span>` : `${formatVND(baseShippingFee)}₫`}
              </span>
            </div>
          </div>

          <div data-shipping="express" class="p-3 hb-rounded-xl hb-border-2 hb-cursor-pointer hb-transition-all d-flex flex-column justify-content-between ${sm === 'express' ? OPTION_ON : OPTION_OFF}">
            <div class="d-flex align-items-start justify-content-between gap-2">
              <div>
                <div class="d-flex align-items-center hb-gap-1_5">
                  <p class="fw-bold hb-text-sm hb-text-slate-900">Giao Hỏa Tốc 2H</p>
                  <span class="hb-text-10px hb-bg-amber-100 hb-text-amber-700 hb-px-1_5 hb-py-0_5 hb-rounded fw-bold">Nội thành</span>
                </div>
                <p class="hb-text-xs hb-text-slate-500 hb-mt-1">Giao ngay trong 2 - 4 giờ</p>
              </div>
              <input type="radio" ${sm === 'express' ? 'checked' : ''} class="hb-mt-1 hb-text-rose-600 hb-focus-ring-rose-500">
            </div>
            <div class="hb-mt-4 pt-2 hb-border-t hb-border-slate-100 d-flex align-items-center justify-content-between hb-text-xs">
              <span class="hb-text-slate-500">Phí giao hàng:</span>
              <span class="fw-bold hb-text-slate-900">50.000₫</span>
            </div>
          </div>
        </div>
      </div>

      <div class="hb-bg-white hb-rounded-2xl hb-p-6 hb-sm-p-8 hb-border hb-border-slate-200 hb-shadow-sm">
        <div class="d-flex align-items-center hb-gap-2_5 pb-3 hb-mb-4 hb-border-b hb-border-slate-100">
          <div class="p-2 hb-rounded-xl hb-bg-purple-50 hb-text-purple-600">
            ${icon('CreditCard', 20)}
          </div>
          <div>
            <h2 class="hb-text-lg fw-bold hb-text-slate-900">2. Chọn Hình Thức Thanh Toán</h2>
            <p class="hb-text-xs hb-text-slate-500">Bảo mật thông tin thanh toán 100%</p>
          </div>
        </div>

        <div class="hb-space-y-3">
          <div data-payment="qr_bank" class="p-3 hb-rounded-xl hb-border-2 hb-cursor-pointer hb-transition-all ${pm === 'qr_bank' ? OPTION_ON : OPTION_OFF}">
            <div class="d-flex align-items-start justify-content-between hb-gap-3">
              <div class="d-flex align-items-start hb-gap-3">
                <div class="hb-w-10 hb-h-10 hb-rounded-lg hb-bg-pink-100 hb-text-pink-600 d-flex align-items-center justify-content-center flex-shrink-0">
                  ${icon('QrCode', 22)}
                </div>
                <div>
                  <div class="d-flex align-items-center gap-2">
                    <p class="fw-bold hb-text-sm hb-text-slate-900">Chuyển khoản QR Ngân Hàng (VietQR 24/7)</p>
                    <span class="hb-px-2 hb-py-0_5 rounded-pill hb-text-10px fw-bold hb-bg-rose-100 hb-text-rose-600">
                      Khuyên dùng
                    </span>
                  </div>
                  <p class="hb-text-xs hb-text-slate-500 hb-mt-1">
                    Tự động tạo mã QR chính xác số tiền &amp; nội dung đơn ở bước tiếp theo. Quét được từ tất cả ngân hàng.
                  </p>
                </div>
              </div>
              <input type="radio" ${pm === 'qr_bank' ? 'checked' : ''} class="hb-mt-1 hb-text-rose-600 hb-focus-ring-rose-500">
            </div>

            ${pm === 'qr_bank' ? `
            <div class="hb-mt-3_5 hb-pt-3 hb-border-t hb-border-rose-100 hb-text-xs hb-text-slate-600 hb-bg-white-70 hb-p-3 hb-rounded-lg d-flex align-items-center gap-2">
              ${icon('QrCode', 16, 'hb-text-rose-500 flex-shrink-0')}
              <span>Mã QR cá nhân hóa sẽ hiển thị ngay khi bạn ấn Xác Nhận Đặt Hàng.</span>
            </div>` : ''}
          </div>

          <div data-payment="cod" class="p-3 hb-rounded-xl hb-border-2 hb-cursor-pointer hb-transition-all ${pm === 'cod' ? OPTION_ON : OPTION_OFF}">
            <div class="d-flex align-items-start justify-content-between hb-gap-3">
              <div class="d-flex align-items-start hb-gap-3">
                <div class="hb-w-10 hb-h-10 hb-rounded-lg hb-bg-emerald-100 hb-text-emerald-600 d-flex align-items-center justify-content-center flex-shrink-0">
                  ${icon('Truck', 22)}
                </div>
                <div>
                  <p class="fw-bold hb-text-sm hb-text-slate-900">Thanh toán khi nhận hàng (COD)</p>
                  <p class="hb-text-xs hb-text-slate-500 hb-mt-1">
                    Kiểm tra hàng trước khi thanh toán bằng tiền mặt cho shipper
                  </p>
                </div>
              </div>
              <input type="radio" ${pm === 'cod' ? 'checked' : ''} class="hb-mt-1 hb-text-rose-600 hb-focus-ring-rose-500">
            </div>
          </div>

          <div data-payment="momo" class="p-3 hb-rounded-xl hb-border-2 hb-cursor-pointer hb-transition-all ${pm === 'momo' ? OPTION_ON : OPTION_OFF}">
            <div class="d-flex align-items-start justify-content-between hb-gap-3">
              <div class="d-flex align-items-start hb-gap-3">
                <div class="hb-w-10 hb-h-10 hb-rounded-lg hb-bg-pink-500 text-white hb-font-black hb-text-xs d-flex align-items-center justify-content-center flex-shrink-0">
                  MoMo
                </div>
                <div>
                  <p class="fw-bold hb-text-sm hb-text-slate-900">Ví Điện Tử MoMo</p>
                  <p class="hb-text-xs hb-text-slate-500 hb-mt-1">
                    Quét mã qua ứng dụng ví điện tử MoMo tiện lợi
                  </p>
                </div>
              </div>
              <input type="radio" ${pm === 'momo' ? 'checked' : ''} class="hb-mt-1 hb-text-rose-600 hb-focus-ring-rose-500">
            </div>
          </div>
        </div>
      </div>

      <div class="d-flex align-items-center justify-content-between gap-3 pt-2">
        <button type="button" id="back-to-step1" class="hb-px-6 hb-py-3 hb-rounded-xl hb-border hb-border-slate-200 hb-hover-bg-slate-100 hb-font-semibold hb-text-xs hb-text-slate-700 hb-transition-colors d-flex align-items-center hb-gap-1_5 hb-cursor-pointer">
          ${icon('ArrowLeft', 16)} Quay lại thông tin
        </button>

        <button type="button" id="confirm-order" class="hb-px-8 hb-py-3_5 hb-rounded-xl hb-bg-rose-600 hb-hover-bg-rose-700 text-white hb-font-bold hb-text-sm hb-transition-all hb-shadow-md hb-hover-shadow-lg d-flex align-items-center gap-2 hb-cursor-pointer">
          Xác Nhận Đặt Hàng ${icon('ChevronRight', 16)}
        </button>
      </div>
    </div>`;
}

function bindStep2(el) {
  el.querySelectorAll('[data-shipping]').forEach(d => d.addEventListener('click', function () {
    state.shippingMethod = d.getAttribute('data-shipping');
    render();
  }));
  el.querySelectorAll('[data-payment]').forEach(d => d.addEventListener('click', function () {
    state.paymentMethod = d.getAttribute('data-payment');
    render();
  }));
  el.querySelector('#back-to-step1').addEventListener('click', () => goToStep(1));
  el.querySelector('#confirm-order').addEventListener('click', confirmOrder);
}

/* ---------- Bước 3: Hoàn tất ---------- */
function copyButton(field, text) {
  return `
    <button data-copy="${field}" data-text="${escapeHtml(text)}" class="hb-px-3 hb-py-1_5 hb-rounded-lg hb-bg-white hb-border hb-text-xs hb-font-semibold d-flex align-items-center gap-1 hb-transition-colors hb-shadow-xs ${field === 'accNo' ? 'hb-border-slate-200 hb-hover-bg-slate-100 hb-text-slate-700' : field === 'amount' ? 'hb-border-rose-200 hb-hover-bg-rose-50 hb-text-rose-700' : 'hb-border-amber-200 hb-hover-bg-amber-50 hb-text-amber-800'}">
      ${state.copiedField === field ? `${icon('Check', 14, 'hb-text-emerald-500')} Đã chép` : `${icon('Copy', 14)} Sao chép`}
    </button>`;
}

function step3HTML() {
  const o = state.createdOrder;
  const qrImageUrl = `https://img.vietqr.io/image/${BANK_CONFIG.bankId}-${BANK_CONFIG.accountNo}-compact2.png?amount=${o.total}&addInfo=${o.id}&accountName=${encodeURIComponent(BANK_CONFIG.accountName)}`;
  return `
    <div class="hb-max-w-3xl hb-mx-auto hb-space-y-6 hb-duration-300">
      <div class="hb-bg-white hb-rounded-2xl hb-p-6 hb-sm-p-8 hb-border hb-border-emerald-200 hb-shadow-sm text-center">
        <div class="hb-w-16 hb-h-16 hb-bg-emerald-100 hb-text-emerald-600 rounded-pill d-flex align-items-center justify-content-center hb-mx-auto hb-mb-4">
          ${icon('CheckCircle2', 36)}
        </div>
        <h1 class="hb-text-2xl hb-font-black hb-text-slate-900">Đặt Hàng Thành Công!</h1>
        <p class="hb-text-sm hb-text-slate-600 hb-mt-1">
          Cảm ơn bạn đã tin tưởng mua sắm mỹ phẩm tại Beauty Store.
        </p>
        <div class="d-inline-flex align-items-center gap-2 hb-mt-4 hb-px-4 hb-py-1_5 rounded-pill hb-bg-slate-100 hb-text-slate-800 hb-text-xs fw-semibold">
          <span>Mã đơn hàng:</span>
          <strong class="hb-text-rose-600 hb-font-mono hb-text-sm">${o.id}</strong>
          <button data-copy="orderId" data-text="${o.id}" class="hb-text-slate-400 hb-hover-text-slate-700" title="Sao chép mã">
            ${state.copiedField === 'orderId' ? icon('Check', 14, 'hb-text-emerald-500') : icon('Copy', 14)}
          </button>
        </div>
      </div>

      ${o.paymentCode === 'qr_bank' ? `
      <div class="hb-bg-white hb-rounded-2xl hb-p-6 hb-sm-p-8 hb-border hb-border-rose-200 hb-shadow-lg position-relative overflow-hidden">
        <div class="position-absolute top-0 end-0 hb-bg-gradient-to-l hb-from-rose-500 hb-to-pink-500 text-white hb-text-10px hb-font-bold px-3 py-1 hb-rounded-bl-xl text-uppercase hb-tracking-wider">
          VietQR 24/7 Tự Động
        </div>

        <div class="d-flex align-items-center hb-gap-3 hb-mb-6">
          <div class="hb-p-2_5 hb-rounded-xl hb-bg-pink-50 hb-text-pink-600">
            ${icon('QrCode', 24)}
          </div>
          <div>
            <h2 class="hb-text-lg fw-bold hb-text-slate-900">Quét Mã QR Để Thanh Toán</h2>
            <p class="hb-text-xs hb-text-slate-500">Mở ứng dụng ngân hàng và quét mã bên dưới</p>
          </div>
        </div>

        <div class="d-grid hb-grid-cols-1 hb-md-grid-cols-12 hb-gap-8 align-items-center">
          <div class="hb-md-col-span-5 d-flex flex-column align-items-center justify-content-center p-3 hb-bg-slate-50 hb-rounded-2xl hb-border hb-border-slate-200">
            <div class="hb-bg-white hb-p-2_5 hb-rounded-xl hb-shadow-xs hb-border hb-border-slate-200 hb-max-w-240px">
              <img src="${qrImageUrl}" alt="VietQR Payment" class="w-100 h-auto object-fit-contain hb-rounded-lg">
            </div>
            <span class="hb-text-11px hb-text-slate-400 hb-mt-2 d-flex align-items-center gap-1 fw-medium">
              ⚡ Tự động điền số tiền &amp; nội dung
            </span>
          </div>

          <div class="hb-md-col-span-7 hb-space-y-3 hb-text-xs hb-sm-text-sm">
            <div class="hb-p-3_5 hb-rounded-xl hb-bg-slate-50 hb-border hb-border-slate-200">
              <div class="d-flex align-items-center justify-content-between hb-text-slate-500 hb-text-xs hb-mb-1">
                <span>Ngân hàng thụ hưởng</span>
              </div>
              <p class="fw-bold hb-text-slate-900">${BANK_CONFIG.bankName}</p>
            </div>

            <div class="hb-p-3_5 hb-rounded-xl hb-bg-slate-50 hb-border hb-border-slate-200 d-flex align-items-center justify-content-between">
              <div>
                <span class="hb-text-slate-500 hb-text-xs d-block hb-mb-1">Số tài khoản</span>
                <span class="hb-font-mono hb-font-black hb-text-base hb-text-slate-900 hb-tracking-wider">
                  ${BANK_CONFIG.accountNo}
                </span>
              </div>
              ${copyButton('accNo', BANK_CONFIG.accountNo)}
            </div>

            <div class="hb-p-3_5 hb-rounded-xl hb-bg-slate-50 hb-border hb-border-slate-200">
              <span class="hb-text-slate-500 hb-text-xs d-block hb-mb-1">Chủ tài khoản</span>
              <span class="fw-bold hb-text-slate-900 text-uppercase">
                ${BANK_CONFIG.accountName}
              </span>
            </div>

            <div class="hb-p-3_5 hb-rounded-xl hb-bg-rose-50-60 hb-border hb-border-rose-200 d-flex align-items-center justify-content-between">
              <div>
                <span class="hb-text-slate-600 hb-text-xs d-block hb-mb-1">Số tiền thanh toán</span>
                <span class="fw-bold hb-text-lg hb-text-rose-600">
                  ${formatVND(o.total)}₫
                </span>
              </div>
              ${copyButton('amount', String(o.total))}
            </div>

            <div class="hb-p-3_5 hb-rounded-xl hb-bg-amber-50-60 hb-border hb-border-amber-200 d-flex align-items-center justify-content-between">
              <div>
                <span class="hb-text-slate-600 hb-text-xs d-block hb-mb-1">
                  Nội dung chuyển khoản (Bắt buộc ghi đúng)
                </span>
                <span class="hb-font-mono fw-bold hb-text-sm hb-text-slate-900">
                  ${o.id}
                </span>
              </div>
              ${copyButton('content', o.id)}
            </div>
          </div>
        </div>

        <div class="hb-mt-6 pt-4 hb-border-t hb-border-slate-100 d-grid hb-grid-cols-1 hb-sm-grid-cols-3 hb-gap-3 text-center hb-text-xs hb-text-slate-600">
          <div class="hb-p-3 hb-bg-slate-50 hb-rounded-xl">
            <span class="hb-w-5 hb-h-5 hb-bg-rose-100 hb-text-rose-600 fw-bold rounded-pill d-inline-flex align-items-center justify-content-center hb-mb-1">1</span>
            <p class="fw-medium">Mở App Ngân Hàng bất kỳ trên điện thoại</p>
          </div>
          <div class="hb-p-3 hb-bg-slate-50 hb-rounded-xl">
            <span class="hb-w-5 hb-h-5 hb-bg-rose-100 hb-text-rose-600 fw-bold rounded-pill d-inline-flex align-items-center justify-content-center hb-mb-1">2</span>
            <p class="fw-medium">Chọn tính năng "Quét mã QR" và chiếu camera</p>
          </div>
          <div class="hb-p-3 hb-bg-slate-50 hb-rounded-xl">
            <span class="hb-w-5 hb-h-5 hb-bg-rose-100 hb-text-rose-600 fw-bold rounded-pill d-inline-flex align-items-center justify-content-center hb-mb-1">3</span>
            <p class="fw-medium">Kiểm tra thông tin tiền &amp; xác nhận thanh toán</p>
          </div>
        </div>

        <div class="hb-mt-6 text-center">
          ${!state.isPaymentConfirmed ? `
          <button type="button" id="confirm-paid" class="hb-w-full hb-sm-w-auto hb-px-8 hb-py-3 hb-rounded-xl hb-bg-emerald-600 hb-hover-bg-emerald-700 text-white hb-font-bold hb-text-sm hb-transition-all hb-shadow-md hb-cursor-pointer d-inline-flex align-items-center justify-content-center gap-2">
            ${icon('Check', 18)} Tôi Đã Chuyển Khoản Thành Công
          </button>` : `
          <div class="d-inline-flex align-items-center gap-2 hb-p-3 hb-bg-emerald-50 hb-text-emerald-700 hb-rounded-xl hb-font-medium hb-text-xs hb-border hb-border-emerald-200">
            ${icon('CheckCircle2', 16)} Đã ghi nhận! Nhân viên sẽ đối soát và gửi hàng trong thời gian sớm nhất.
          </div>`}
        </div>
      </div>` : ''}

      ${o.paymentCode === 'cod' ? `
      <div class="hb-bg-white hb-rounded-2xl hb-p-6 hb-sm-p-8 hb-border hb-border-slate-200 hb-shadow-sm text-center">
        <div class="hb-w-12 hb-h-12 hb-bg-amber-100 hb-text-amber-600 rounded-pill d-flex align-items-center justify-content-center hb-mx-auto hb-mb-3">
          ${icon('Truck', 24)}
        </div>
        <h2 class="hb-text-base fw-bold hb-text-slate-900">Thanh Toán Khi Nhận Hàng (COD)</h2>
        <p class="hb-text-xs hb-text-slate-500 hb-max-w-md hb-mx-auto hb-mt-1 hb-mb-4">
          Bạn sẽ thanh toán số tiền <strong class="hb-text-rose-600">${formatVND(o.total)}₫</strong> bằng tiền mặt cho shipper khi nhận hàng.
        </p>
        <div class="hb-p-3_5 hb-bg-slate-50 hb-rounded-xl hb-max-w-md mx-auto hb-text-xs hb-text-slate-600 text-start hb-border hb-border-slate-200">
          <p class="fw-semibold hb-text-slate-800 hb-mb-1">📦 Lưu ý giao nhận:</p>
          <ul class="hb-list-disc hb-list-inside hb-space-y-1 hb-text-slate-500">
            <li>Bạn được đồng kiểm ngoại quan sản phẩm trước khi nhận.</li>
            <li>Nhân viên sẽ liên hệ số điện thoại ${escapeHtml(o.phone)} trước khi giao.</li>
          </ul>
        </div>
      </div>` : ''}

      ${o.paymentCode === 'momo' ? `
      <div class="hb-bg-white hb-rounded-2xl hb-p-6 hb-sm-p-8 hb-border hb-border-pink-200 hb-shadow-sm text-center">
        <div class="hb-w-12 hb-h-12 hb-bg-pink-500 text-white hb-font-black hb-text-sm rounded-pill d-flex align-items-center justify-content-center hb-mx-auto hb-mb-3">
          MoMo
        </div>
        <h2 class="hb-text-base fw-bold hb-text-slate-900">Thanh Toán Qua Ví Điện Tử MoMo</h2>
        <p class="hb-text-xs hb-text-slate-500 hb-max-w-md hb-mx-auto hb-mt-1 hb-mb-4">
          Vui lòng mở ứng dụng MoMo và chuyển số tiền <strong class="hb-text-rose-600">${formatVND(o.total)}₫</strong> tới SĐT <strong class="hb-text-slate-800">${BANK_CONFIG.accountNo}</strong> kèm nội dung <strong class="hb-text-rose-600">${o.id}</strong>.
        </p>
      </div>` : ''}

      <div class="hb-bg-white hb-rounded-2xl hb-p-6 hb-sm-p-8 hb-border hb-border-slate-200 hb-shadow-sm">
        <h3 class="hb-text-sm hb-font-bold hb-text-slate-900 hb-mb-4 pb-2 hb-border-b hb-border-slate-100">
          Chi Tiết Đơn Hàng #${o.id}
        </h3>

        <div class="d-grid hb-grid-cols-1 hb-sm-grid-cols-2 gap-3 hb-text-xs hb-mb-6">
          <div>
            <p class="hb-text-slate-400">Người nhận:</p>
            <p class="fw-bold hb-text-slate-800 hb-mt-0_5">${escapeHtml(o.customerName)} - ${escapeHtml(o.phone)}</p>
            <p class="hb-text-slate-500 hb-mt-1">${escapeHtml(o.shippingAddress)}</p>
          </div>
          <div>
            <p class="hb-text-slate-400">Thời gian đặt:</p>
            <p class="fw-bold hb-text-slate-800 hb-mt-0_5">${o.date}</p>
            <p class="hb-text-slate-500 hb-mt-1">Phương thức: ${o.paymentMethod}</p>
          </div>
        </div>

        <div class="hb-space-y-3 pt-3 hb-border-t hb-border-slate-100">
          ${o.items.map(item => `
          <div class="d-flex align-items-center justify-content-between hb-text-xs py-1">
            <div class="d-flex align-items-center hb-gap-3">
              <img src="${getImageUrl(item.image)}" alt="${escapeHtml(item.name)}" class="hb-w-10 hb-h-10 object-fit-cover hb-rounded-lg hb-border hb-border-slate-200 flex-shrink-0 hb-bg-slate-50" onerror="imgFallback(this)">
              <div>
                <p class="fw-semibold hb-text-slate-800 hb-line-clamp-1">${escapeHtml(item.name)}</p>
                <span class="hb-text-slate-400">SL: x${item.quantity}</span>
              </div>
            </div>
            <span class="fw-bold hb-text-slate-800">
              ${formatVND(item.price * item.quantity)}₫
            </span>
          </div>`).join('')}
        </div>

        <div class="pt-3 hb-mt-4 hb-border-t hb-border-slate-100 hb-space-y-1_5 hb-text-xs hb-text-slate-600">
          <div class="d-flex justify-content-between">
            <span>Tạm tính:</span>
            <span>${formatVND(o.subtotal)}₫</span>
          </div>
          <div class="d-flex justify-content-between">
            <span>Phí vận chuyển:</span>
            <span>${o.shippingFee === 0 ? 'Miễn phí' : `${formatVND(o.shippingFee)}₫`}</span>
          </div>
          ${o.discountAmount > 0 ? `
          <div class="d-flex justify-content-between hb-text-rose-600">
            <span>Giảm giá Voucher:</span>
            <span>-${formatVND(o.discountAmount)}₫</span>
          </div>` : ''}
          <div class="d-flex justify-content-between hb-text-sm hb-font-bold hb-text-slate-900 pt-2 hb-border-t hb-border-slate-100">
            <span>Tổng thanh toán:</span>
            <span class="hb-text-rose-600 hb-text-base">${formatVND(o.total)}₫</span>
          </div>
        </div>
      </div>

      <div class="d-flex hb-flex-col hb-sm-flex-row align-items-center justify-content-center hb-gap-3 pt-2">
        <a href="${url('/order-tracking')}" class="hb-w-full hb-sm-w-auto hb-px-6 hb-py-3 hb-rounded-xl hb-bg-slate-900 hb-hover-bg-slate-800 text-white hb-font-bold hb-text-xs text-uppercase hb-tracking-wider hb-transition-colors d-flex align-items-center justify-content-center gap-2 hb-shadow-sm">
          ${icon('ExternalLink', 15)} Tra Cứu &amp; Theo Dõi Đơn Hàng
        </a>

        <a href="${url('/products')}" class="hb-w-full hb-sm-w-auto hb-px-6 hb-py-3 hb-rounded-xl hb-bg-white hb-border hb-border-slate-200 hb-hover-bg-slate-50 hb-text-slate-700 hb-font-bold hb-text-xs text-uppercase hb-tracking-wider hb-transition-colors d-flex align-items-center justify-content-center gap-2">
          Tiếp Tục Mua Sắm
        </a>
      </div>
    </div>`;
}

function bindStep3(el) {
  el.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', function () {
    copyText(b.getAttribute('data-text'), b.getAttribute('data-copy'), render);
  }));
  const paid = el.querySelector('#confirm-paid');
  if (paid) paid.addEventListener('click', function () {
    state.isPaymentConfirmed = true;
    render();
  });
}

/* ---------- Cột phải: tóm tắt đơn hàng ---------- */
function summaryHTML() {
  const cart = Cart.items;
  const { subtotal, shippingFee, discountAmount, finalTotal } = totals();
  const v = state.appliedVoucher;
  return `
    <div id="checkout-summary" class="hb-lg-col-span-5 hb-xl-col-span-4 hb-space-y-4">
      <div class="hb-bg-white hb-rounded-2xl p-4 hb-border hb-border-slate-200 hb-shadow-sm position-sticky hb-top-24">
        <div class="d-flex align-items-center justify-content-between hb-pb-3 hb-mb-4 hb-border-b hb-border-slate-100">
          <h3 class="hb-font-bold hb-text-sm hb-text-slate-900 text-uppercase hb-tracking-wider">
            Đơn Hàng (${cart.reduce((s, i) => s + i.quantity, 0)} món)
          </h3>
          <a href="${url('/products')}" class="hb-text-xs hb-text-rose-600 hb-hover-underline">
            Thêm món khác
          </a>
        </div>

        <div class="hb-max-h-64 overflow-y-auto hb-space-y-3 pe-1 hb-divide-y hb-divide-slate-100 hb-scrollbar-thin">
          ${cart.map(item => `
          <div class="d-flex hb-gap-3 hb-pt-3 hb-first-pt-0">
            <img src="${getImageUrl(item.image)}" alt="${escapeHtml(item.name)}" class="hb-w-14 hb-h-16 object-fit-cover hb-rounded-lg hb-border hb-border-slate-100 flex-shrink-0 hb-bg-slate-50" onerror="imgFallback(this)">
            <div class="flex-grow-1 d-flex flex-column justify-content-between hb-text-xs">
              <div>
                <p class="fw-semibold hb-text-slate-800 hb-line-clamp-1">${escapeHtml(item.name)}</p>
                ${item.size ? `<p class="hb-text-slate-400 hb-mt-0_5 hb-text-11px">Loại: ${escapeHtml(item.size)}</p>` : ''}
              </div>
              <div class="d-flex align-items-center justify-content-between hb-mt-2">
                <span class="hb-text-slate-500 fw-medium">SL: x${item.quantity}</span>
                <span class="fw-bold hb-text-rose-600">
                  ${formatVND(item.price * item.quantity)}₫
                </span>
              </div>
            </div>
          </div>`).join('')}
        </div>

        <div class="pt-3 hb-mt-4 hb-border-t hb-border-slate-100">
          <label class="d-block hb-text-xs fw-semibold hb-text-slate-700 hb-mb-1_5">
            Mã Giảm Giá / Voucher
          </label>

          ${v ? `
          <div class="d-flex align-items-center justify-content-between hb-p-2_5 hb-rounded-xl hb-bg-emerald-50 hb-border hb-border-emerald-200 hb-text-xs">
            <div class="d-flex align-items-center hb-gap-1_5 hb-text-emerald-700 fw-bold">
              ${icon('Check', 15)}
              <span>Đã dùng: ${v.code}</span>
            </div>
            <button type="button" id="remove-voucher" class="hb-text-slate-400 hb-hover-text-rose-600 fw-bold hb-text-xs hb-cursor-pointer">
              Bỏ chọn
            </button>
          </div>` : `
          <div class="d-flex gap-2">
            <input type="text" id="voucher-input" placeholder="Nhập mã (VD: MEGA30K)" value="${escapeHtml(state.voucherCode)}" class="flex-grow-1 hb-px-3 hb-py-2 hb-rounded-xl hb-border hb-border-slate-200 hb-text-xs text-uppercase hb-focus-outline-none hb-focus-border-rose-500">
            <button type="button" id="apply-voucher" class="px-3 py-2 hb-bg-slate-900 hb-hover-bg-slate-800 text-white hb-rounded-xl hb-text-xs fw-bold hb-transition-colors flex-shrink-0 hb-cursor-pointer">
              Áp Dụng
            </button>
          </div>`}

          ${state.voucherError ? `<p class="hb-text-rose-500 hb-text-11px hb-mt-1_5">${state.voucherError}</p>` : ''}

          ${!v ? `
          <div class="hb-mt-2 d-flex flex-wrap hb-gap-1_5">
            ${AVAILABLE_VOUCHERS.map(vc => `
            <button type="button" data-voucher="${vc.code}" class="hb-text-10px px-2 py-1 hb-rounded-md hb-border hb-border-dashed hb-border-rose-300 hb-text-rose-600 hb-hover-bg-rose-50 hb-font-semibold hb-transition-colors d-flex align-items-center gap-1 hb-cursor-pointer">
              ${icon('Ticket', 11)} ${vc.code}
            </button>`).join('')}
          </div>` : ''}
        </div>

        <div class="pt-3 hb-mt-4 hb-border-t hb-border-slate-100 hb-space-y-2 hb-text-xs hb-text-slate-600">
          <div class="d-flex justify-content-between">
            <span>Tạm tính</span>
            <span class="fw-medium hb-text-slate-900">${formatVND(subtotal)}₫</span>
          </div>
          <div class="d-flex justify-content-between">
            <span>Phí vận chuyển</span>
            <span class="fw-medium hb-text-slate-900">
              ${shippingFee === 0 ? `<span class="hb-text-emerald-600 fw-bold">Miễn phí</span>` : `${formatVND(shippingFee)}₫`}
            </span>
          </div>
          ${discountAmount > 0 ? `
          <div class="d-flex justify-content-between hb-text-rose-600">
            <span>Giảm giá</span>
            <span class="fw-bold">-${formatVND(discountAmount)}₫</span>
          </div>` : ''}

          <div class="hb-pt-3 hb-border-t hb-border-slate-100 d-flex justify-content-between align-items-baseline">
            <span class="hb-text-sm fw-bold hb-text-slate-900">Tổng thanh toán:</span>
            <span class="hb-text-xl hb-font-black hb-text-rose-600">
              ${formatVND(finalTotal)}₫
            </span>
          </div>
        </div>

        <div class="hb-mt-6 pt-3 hb-border-t hb-border-slate-100 hb-space-y-2 hb-text-11px hb-text-slate-500">
          <div class="d-flex align-items-center gap-2">
            ${icon('ShieldCheck', 14, 'hb-text-emerald-600 flex-shrink-0')}
            <span>Cam kết 100% mỹ phẩm chính hãng có tem phụ</span>
          </div>
          <div class="d-flex align-items-center gap-2">
            ${icon('Clock', 14, 'hb-text-blue-600 flex-shrink-0')}
            <span>Đổi trả miễn phí trong vòng 7 ngày nếu lỗi</span>
          </div>
        </div>
      </div>
    </div>`;
}

function renderSummary() {
  const old = document.getElementById('checkout-summary');
  if (!old) return;
  const el = replaceWithHTML(old, summaryHTML());
  const input = el.querySelector('#voucher-input');
  if (input) {
    input.addEventListener('input', function () {
      state.voucherCode = input.value.toUpperCase();
      input.value = state.voucherCode;
    });
  }
  const apply = el.querySelector('#apply-voucher');
  if (apply) apply.addEventListener('click', () => applyVoucher());
  const remove = el.querySelector('#remove-voucher');
  if (remove) remove.addEventListener('click', removeVoucher);
  el.querySelectorAll('[data-voucher]').forEach(b => b.addEventListener('click', () => applyVoucher(b.getAttribute('data-voucher'))));
}

/* ---------- Render toàn trang ---------- */
function render() {
  const step = state.currentStep;
  if (Cart.items.length === 0 && step !== 3) {
    setHTML(root, emptyCartHTML());
    return;
  }

  setHTML(root, `
    <div class="min-vh-100 hb-bg-slate-50 hb-text-slate-800 hb-pb-16">
      ${stepperHTML()}

      <div class="hb-container mx-auto hb-px-4 hb-sm-px-6 hb-lg-px-8 hb-max-w-6xl hb-py-8">
        <div class="d-grid hb-grid-cols-1 hb-lg-grid-cols-12 hb-gap-8">

          <div id="checkout-step" class="${step === 3 ? cx('hb-lg-col-span-12') : cx('hb-lg-col-span-7 hb-xl-col-span-8')}">
            ${step === 1 ? step1HTML() : ''}
            ${step === 2 ? step2HTML() : ''}
            ${step === 3 && state.createdOrder ? step3HTML() : ''}
          </div>

          ${step !== 3 ? '<div id="checkout-summary"></div>' : ''}

        </div>
      </div>
    </div>`);

  // Stepper
  root.querySelectorAll('[data-step-nav]').forEach(b => b.addEventListener('click', function () {
    const target = Number(b.getAttribute('data-step-nav'));
    if (target === 1 && state.currentStep === 2) goToStep(1);
    if (target === 2 && state.currentStep !== 3 && validateStep1()) goToStep(2);
  }));

  const stepEl = root.querySelector('#checkout-step');
  if (step === 1) bindStep1(stepEl);
  if (step === 2) bindStep2(stepEl);
  if (step === 3) bindStep3(stepEl);
  if (step !== 3) renderSummary();
}

// Giỏ hàng thay đổi (vd: sửa trong CartPanel) -> vẽ lại trang
Cart.subscribe(function () {
  // Không vẽ lại khi chỉ mở/đóng panel và đang gõ ở bước 1
  const active = document.activeElement;
  if (active && root.contains(active) && active.matches('input, textarea, select')) {
    renderSummary();
    return;
  }
  render();
});

render();
