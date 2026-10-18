/* ==========================================================================
   TRANG SALE (sale.html)
   ========================================================================== */
initLayout();

// Danh sách mã giảm giá độc quyền (màu nhãn được đặt trong renderVouchers)
const VOUCHERS = [
  { code: 'MEGA30K', discount: '30.000₫', minOrder: 'Đơn từ 299K', desc: 'Áp dụng toàn sàn mỹ phẩm', tag: 'HOT DEAL', expires: 'Còn 3 ngày' },
  { code: 'BEAUTY50K', discount: '50.000₫', minOrder: 'Đơn từ 499K', desc: 'Cho combo skincare & serum', tag: 'BÁN CHẠY', expires: 'Còn 2 ngày' },
  { code: 'VIP100K', discount: '100.000₫', minOrder: 'Đơn từ 899K', desc: 'Ưu đãi dành cho thành viên VIP', tag: 'SIÊU TIẾT KIỆM', expires: 'Còn 1 ngày' },
  { code: 'FREESHIP', discount: 'FREESHIP', minOrder: 'Đơn từ 199K', desc: 'Miễn phí giao hàng toàn quốc', tag: 'TOÀN QUỐC', expires: 'Còn 3 ngày' }
];

// Tab lọc danh mục
const CATEGORY_TABS = [
  { id: 'all', label: '🔥 Tất Cả Deal' },
  { id: 'duong-am', label: 'Dưỡng Ẩm & Phục Hồi' },
  { id: 'cham-soc-da', label: 'Chăm Sóc Da & Cơ Thể' },
  { id: 'tre-em', label: 'Dịu Nhẹ Trẻ Em' },
  { id: 'combo', label: 'Combo Tiết Kiệm' }
];

let activeTab = 'all';
let copiedCode = null;

/* ---------- 1. Đồng hồ đếm ngược (lưu thời điểm kết thúc vào localStorage) ---------- */
(function initCountdown() {
  const storageKey = 'hb_mega_sale_end_time';
  let endTime = localStorage.getItem(storageKey);
  if (!endTime || isNaN(Number(endTime))) {
    const target = Date.now() + (3 * 24 * 60 * 60 * 1000) + (14 * 60 * 60 * 1000);
    localStorage.setItem(storageKey, target.toString());
    endTime = target.toString();
  }
  const pad = n => String(n).padStart(2, '0');
  setInterval(function () {
    const distance = Math.max(0, Number(endTime) - Date.now());
    document.getElementById('sale-days').textContent = pad(Math.floor(distance / (1000 * 60 * 60 * 24)));
    document.getElementById('sale-hours').textContent = pad(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
    document.getElementById('sale-minutes').textContent = pad(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)));
    document.getElementById('sale-seconds').textContent = pad(Math.floor((distance % (1000 * 60)) / 1000));
  }, 1000);
})();

/* ---------- 2. Chuẩn bị dữ liệu sản phẩm sale ---------- */
const allSaleProducts = PRODUCTS.slice(0, 30).map(function (p, index) {
  const baseOldPrice = p.originalPrice && p.originalPrice > p.price
    ? p.originalPrice
    : Math.round(p.price * (1.3 + (index % 4) * 0.1));
  const discount = Math.round(((baseOldPrice - p.price) / baseOldPrice) * 100);
  const soldCount = 50 + (index * 13) % 180;
  const totalStock = soldCount + 5 + (index % 8);
  const soldPercent = Math.min(96, Math.round((soldCount / totalStock) * 100));
  return Object.assign({}, p, {
    oldPrice: baseOldPrice,
    discountPercent: discount > 0 ? discount : 35,
    soldCount: soldCount,
    totalStock: totalStock,
    soldPercent: soldPercent
  });
});
const flashSaleHighlights = allSaleProducts.slice(0, 4);

function getFilteredProducts() {
  const lower = s => (s || '').toLowerCase();
  if (activeTab === 'all') return allSaleProducts.slice(4);
  if (activeTab === 'duong-am') return allSaleProducts.filter(p => lower(p.name).includes('ẩm') || lower(p.subCategory).includes('ẩm') || lower(p.category).includes('ẩm'));
  if (activeTab === 'cham-soc-da') return allSaleProducts.filter(p => lower(p.category).includes('chăm sóc') || lower(p.category).includes('cơ thể'));
  if (activeTab === 'tre-em') return allSaleProducts.filter(p => lower(p.name).includes('bé') || lower(p.category).includes('trẻ em'));
  if (activeTab === 'combo') return allSaleProducts.filter(p => p.price > 350000);
  return allSaleProducts.slice(4);
}

/* ---------- 3. Voucher ---------- */
function renderVouchers() {
  const el = document.getElementById('voucher-grid');
  setHTML(el, VOUCHERS.map(voucher => `
    <div class="position-relative hb-bg-gradient-to-br hb-from-white hb-to-pink-50 hb-rounded-2xl hb-p-5 hb-border-2 hb-border-pink-100 hb-hover-border-pink-300 hb-shadow-0_8px_30px_rgb-0-0-0-0_04 hb-hover-shadow-0_8px_30px_rgba-244-114-182-0_15 hb-transition-all hb-duration-300 hb-group d-flex flex-column justify-content-between overflow-hidden">
      <div class="position-absolute hb--left-3 hb-top-1-2 hb--translate-y-1-2 hb-w-6 hb-h-6 rounded-pill hb-bg-white hb-border-r-2 hb-border-pink-100 hb-group-hover-border-pink-300 hb-transition-colors"></div>
      <div class="position-absolute hb--right-3 hb-top-1-2 hb--translate-y-1-2 hb-w-6 hb-h-6 rounded-pill hb-bg-white hb-border-l-2 hb-border-pink-100 hb-group-hover-border-pink-300 hb-transition-colors"></div>

      <div>
        <div class="d-flex align-items-center justify-content-between hb-mb-3">
          <span class="hb-text-10px hb-font-extrabold text-uppercase hb-tracking-wider hb-px-2_5 hb-py-1 rounded-pill hb-shadow-sm ${voucher.code === 'MEGA30K' ? 'hb-bg-pink-500 text-white' : voucher.code === 'BEAUTY50K' ? 'hb-bg-rose-400 text-white' : voucher.code === 'VIP100K' ? 'hb-bg-fuchsia-500 text-white' : 'hb-bg-gradient-to-r hb-from-pink-400 hb-to-rose-400 text-white'}">
            ${voucher.tag}
          </span>
          <span class="hb-text-11px hb-text-pink-600 fw-bold hb-bg-pink-100 hb-px-2 hb-py-0_5 rounded-pill">
            ${voucher.expires}
          </span>
        </div>

        <div class="hb-mb-2">
          <span class="hb-text-2xl hb-sm-text-3xl hb-font-black hb-text-rose-600 hb-tracking-tight hb-drop-shadow-sm">
            ${voucher.discount}
          </span>
          <p class="hb-text-slate-800 fw-bold hb-text-sm hb-mt-1">${voucher.minOrder}</p>
          <p class="hb-text-slate-500 hb-text-xs hb-mt-0_5">${escapeHtml(voucher.desc)}</p>
        </div>
      </div>

      <div class="hb-border-t-2 hb-border-dashed hb-border-pink-200 hb-my-4"></div>

      <div class="d-flex align-items-center justify-content-between gap-2">
        <div class="hb-bg-white hb-border hb-border-pink-200 hb-rounded-lg hb-px-2_5 hb-py-1_5 hb-font-mono hb-font-bold hb-text-xs hb-text-pink-600 hb-tracking-wider hb-shadow-inner">
          ${voucher.code}
        </div>

        <button data-copy="${voucher.code}" class="hb-px-3 hb-py-1_5 hb-rounded-lg hb-text-xs hb-font-bold text-uppercase hb-transition-all d-flex align-items-center hb-gap-1_5 flex-shrink-0 ${copiedCode === voucher.code ? 'hb-bg-emerald-500 text-white hb-shadow-md' : 'hb-bg-pink-500 hb-hover-bg-pink-600 text-white hb-shadow-md hb-shadow-pink-200 hb-active-scale-95'}">
          ${copiedCode === voucher.code ? `${icon('Check', 14)} Đã Lưu!` : `${icon('Copy', 13)} Lưu Mã`}
        </button>
      </div>
    </div>`).join(''));

  el.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', function () {
    const code = b.getAttribute('data-copy');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      copiedCode = code;
      renderVouchers();
      setTimeout(() => { copiedCode = null; renderVouchers(); }, 2500);
    }
  }));
}

/* ---------- 4. Deal tâm điểm ---------- */
function renderHighlights() {
  const el = document.getElementById('flash-highlight-grid');
  setHTML(el, flashSaleHighlights.map(product => `
    <div class="hb-bg-white hb-rounded-2xl overflow-hidden hb-border hb-border-pink-100 hb-hover-border-pink-300 hb-transition-all hb-duration-300 hb-shadow-0_8px_30px_rgb-0-0-0-0_04 hb-hover-shadow-0_8px_30px_rgba-244-114-182-0_2 hb-group d-flex flex-column justify-content-between">
      <div>
        <div class="position-relative hb-aspect-square overflow-hidden hb-bg-white p-2">
          <img src="${getImageUrl(product.image)}" alt="${escapeHtml(product.name)}" class="w-100 h-100 object-fit-cover hb-rounded-xl hb-group-hover-scale-105 hb-transition-transform hb-duration-500" onerror="imgFallback(this)">

          <div class="position-absolute hb-top-4 hb-left-4 hb-bg-gradient-to-r hb-from-pink-500 hb-to-rose-500 text-white hb-font-black hb-text-xs hb-sm-text-sm hb-px-2_5 hb-py-1 hb-rounded-md hb-shadow-lg hb-shadow-pink-500-30 d-flex align-items-center gap-1">
            ${icon('Flame', 13, '', { fill: 'currentColor' })}
            -${product.discountPercent}%
          </div>

          <div class="position-absolute hb-top-4 hb-right-4 hb-bg-white-90 hb-backdrop-blur-md hb-text-amber-500 hb-text-xs hb-font-bold px-2 py-1 hb-rounded-md hb-shadow d-flex align-items-center gap-1 hb-border hb-border-amber-100">
            ${icon('Star', 12, '', { fill: 'currentColor' })} ${product.rating || 4.9}
          </div>
        </div>

        <div class="hb-p-4 hb-sm-p-5">
          <span class="hb-text-11px hb-font-extrabold hb-text-pink-500 text-uppercase hb-tracking-wider d-block hb-mb-1_5 hb-bg-pink-50 hb-w-fit hb-px-2 hb-py-0_5 hb-rounded">
            ${escapeHtml(product.brand || 'CHÍNH HÃNG')}
          </span>

          <a href="${productUrl(product.id)}" class="d-block">
            <h3 class="hb-text-slate-800 hb-font-bold hb-text-sm hb-sm-text-base hb-line-clamp-2 hb-hover-text-pink-600 hb-transition-colors hb-mb-3 hb-leading-snug">
              ${escapeHtml(product.name)}
            </h3>
          </a>

          <div class="d-flex align-items-baseline hb-gap-2_5 hb-mb-4">
            <span class="hb-text-rose-600 hb-font-black hb-text-xl hb-sm-text-2xl hb-drop-shadow-sm">
              ${formatVND(product.price)}₫
            </span>
            <span class="hb-text-slate-400 text-decoration-line-through hb-text-xs hb-sm-text-sm fw-medium">
              ${formatVND(product.oldPrice)}₫
            </span>
          </div>

          <div class="hb-mb-2 hb-bg-rose-50 hb-p-3 hb-rounded-xl hb-border hb-border-pink-100">
            <div class="d-flex justify-content-between align-items-center hb-text-xs fw-semibold hb-mb-2">
              <span class="d-flex align-items-center gap-1 hb-text-rose-600 fw-bold">
                ${icon('Flame', 14, 'hb-text-rose-500 hb-animate-bounce')} Đã bán ${product.soldPercent}%
              </span>
              <span class="hb-text-slate-500 hb-text-11px">
                Còn ${product.totalStock - product.soldCount} suất
              </span>
            </div>
            <div class="w-100 hb-bg-pink-200-50 rounded-pill hb-h-2_5 overflow-hidden">
              <div class="hb-bg-gradient-to-r hb-from-pink-400 hb-via-rose-500 hb-to-red-500 h-100 rounded-pill hb-transition-all hb-duration-1000 position-relative" style="width: ${product.soldPercent}%;">
                <div class="position-absolute hb-inset-0 hb-bg-white-30 hb-animate-pulse_1_5s_infinite"></div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div class="hb-p-4 hb-sm-p-5 hb-pt-0">
        <button data-add="${product.id}" class="w-100 hb-py-3 hb-px-4 hb-bg-gradient-to-r hb-from-pink-500 hb-to-rose-500 hb-hover-from-pink-600 hb-hover-to-rose-600 text-white hb-font-bold text-uppercase hb-text-xs hb-sm-text-sm hb-rounded-xl hb-transition-all hb-shadow-md hb-shadow-pink-200 hb-active-scale-95 d-flex align-items-center justify-content-center gap-2 hb-cursor-pointer">
          ${icon('ShoppingCart', 16)} Thêm Vào Giỏ Hàng
        </button>
      </div>

    </div>`).join(''));
  bindAddButtons(el);
}

/* ---------- 5. Tab danh mục ---------- */
function renderTabs() {
  const el = document.getElementById('sale-tabs');
  setHTML(el, CATEGORY_TABS.map(tab => `
    <button data-tab="${tab.id}" class="hb-px-5 hb-sm-px-6 hb-py-2_5 rounded-pill hb-text-xs hb-sm-text-sm hb-font-bold text-uppercase hb-tracking-wider text-nowrap hb-transition-all hb-duration-300 flex-shrink-0 hb-cursor-pointer ${activeTab === tab.id ? 'hb-bg-gradient-to-r hb-from-pink-500 hb-to-rose-500 hb-text-white hb-shadow-lg hb-shadow-pink-300-50 hb-scale-105' : 'hb-bg-white hb-text-slate-600 hb-hover-bg-pink-50 hb-hover-text-pink-600 hb-border hb-border-pink-200'}">
      ${escapeHtml(tab.label)}
    </button>`).join(''));
  el.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', function () {
    activeTab = b.getAttribute('data-tab');
    renderTabs();
    renderGrid();
  }));
}

/* ---------- 6. Lưới sản phẩm ---------- */
function renderGrid() {
  const products = getFilteredProducts();
  document.getElementById('sale-count').textContent = products.length;
  const el = document.getElementById('sale-grid');
  setHTML(el, products.map(product => `
    <div class="hb-bg-white hb-rounded-xl overflow-hidden hb-border hb-border-pink-100 hb-hover-border-pink-300 hb-transition-all hb-duration-300 hb-shadow-sm hb-hover-shadow-0_8px_25px_rgba-244-114-182-0_15 hb-group d-flex flex-column justify-content-between">
      <div>
        <div class="position-relative hb-aspect-square overflow-hidden hb-bg-white p-2">
          <img src="${getImageUrl(product.image)}" alt="${escapeHtml(product.name)}" class="w-100 h-100 object-fit-cover hb-rounded-lg hb-group-hover-scale-105 hb-transition-transform hb-duration-500" onerror="imgFallback(this)">

          <div class="position-absolute hb-top-3 hb-left-3 hb-bg-gradient-to-r hb-from-pink-500 hb-to-rose-500 text-white hb-text-11px hb-sm-text-xs hb-font-black hb-px-2 hb-py-0_5 hb-rounded hb-shadow-sm">
            -${product.discountPercent}%
          </div>

          <div class="position-absolute hb-inset-x-0 hb-bottom-0 hb-p-3 hb-translate-y-full hb-group-hover-translate-y-0 hb-transition-transform hb-duration-300 hb-hidden hb-md-block">
            <button data-add="${product.id}" class="w-100 hb-py-2_5 hb-bg-white hb-text-pink-600 hb-hover-bg-pink-50 hb-hover-text-rose-600 hb-border hb-border-pink-200 hb-font-bold text-uppercase hb-text-xs hb-rounded-lg hb-shadow-lg d-flex align-items-center justify-content-center hb-gap-1_5 hb-active-scale-95 hb-transition-all">
              ${icon('ShoppingCart', 14)} Thêm vào giỏ
            </button>
          </div>
        </div>

        <div class="hb-p-3 hb-sm-p-4">
          <span class="hb-text-10px hb-text-pink-500 hb-font-bold text-uppercase hb-tracking-wider d-block hb-mb-1 text-truncate hb-bg-pink-50 hb-w-fit hb-px-1_5 hb-py-0_5 hb-rounded">
            ${escapeHtml(product.category)}
          </span>

          <a href="${productUrl(product.id)}" class="d-block">
            <h4 class="hb-text-slate-800 hb-text-xs hb-sm-text-sm hb-font-semibold hb-line-clamp-2 hb-hover-text-pink-600 hb-transition-colors hb-mb-2 hb-leading-snug">
              ${escapeHtml(product.name)}
            </h4>
          </a>

          <div class="d-flex hb-flex-col hb-sm-flex-row hb-sm-items-baseline hb-gap-1 hb-sm-gap-2">
            <span class="hb-text-rose-600 hb-font-black hb-text-sm hb-sm-text-base">
              ${formatVND(product.price)}₫
            </span>
            <span class="hb-text-slate-400 text-decoration-line-through hb-text-11px hb-sm-text-xs">
              ${formatVND(product.oldPrice)}₫
            </span>
          </div>

          <div class="hb-mt-3 hb-pt-3 hb-border-t hb-border-pink-50 hb-text-10px hb-text-slate-500 d-flex align-items-center justify-content-between hb-font-medium">
            <span>Đã bán ${product.soldCount}</span>
            <span class="hb-text-amber-500 d-flex align-items-center hb-gap-0_5 fw-bold">
              ${icon('Star', 10, '', { fill: 'currentColor' })} ${product.rating || 4.8}
            </span>
          </div>
        </div>
      </div>

      <div class="hb-p-3 hb-pt-0 hb-md-hidden">
        <button data-add="${product.id}" class="w-100 py-2 hb-bg-pink-50 hb-hover-bg-pink-500 hb-text-pink-600 hb-hover-text-white hb-font-bold hb-text-xs hb-rounded-lg hb-transition-colors hb-border hb-border-pink-200 d-flex align-items-center justify-content-center gap-1 hb-shadow-sm">
          ${icon('ShoppingCart', 13)} Thêm giỏ
        </button>
      </div>

    </div>`).join(''));
  bindAddButtons(el);
}

/* ---------- Thêm vào giỏ + toast ---------- */
let toastTimer = null;
function showToast(message) {
  let toast = document.getElementById('sale-toast');
  if (toast) toast.remove();
  toast = createFromHTML(`
    <aside id="sale-toast" aria-live="assertive" class="position-fixed hb-top-28 hb-right-4 hb-sm-right-8 hb-z-50 hb-bg-white hb-border hb-border-pink-200 hb-text-slate-800 hb-px-5 hb-py-3 hb-rounded-2xl hb-shadow-0_10px_30px_rgba-244-114-182-0_2 d-flex align-items-center hb-gap-3 hb-duration-200">
      <div class="hb-bg-emerald-100 hb-p-1_5 rounded-pill">
        ${icon('CheckCircle2', 18, 'hb-text-emerald-500 flex-shrink-0')}
      </div>
      <div class="hb-text-xs hb-sm-text-sm">
        <p class="fw-bold hb-text-emerald-600 hb-mb-0_5">Thành công!</p>
        <p class="hb-text-slate-600 hb-line-clamp-1 fw-medium">${escapeHtml(message)}</p>
      </div>
      <button data-open-cart class="hb-ml-2 ps-2 hb-border-l hb-border-pink-100 hb-text-xs hb-font-bold hb-text-pink-600 hb-hover-text-pink-500 text-nowrap">
        Xem giỏ
      </button>
    </aside>`);
  document.querySelector('main main').appendChild(toast);
  toast.querySelector('[data-open-cart]').addEventListener('click', () => Cart.open());
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.remove(), 3000);
}

function bindAddButtons(root) {
  root.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    const product = allSaleProducts.find(p => String(p.id) === b.getAttribute('data-add'));
    Cart.add(product, 'Mặc định', 1);
    showToast(`Đã thêm "${product.name}" vào giỏ hàng!`);
  }));
}

/* ---------- Cuộn tới section ---------- */
document.querySelectorAll('[data-scroll]').forEach(b => b.addEventListener('click', function () {
  const target = document.getElementById(b.getAttribute('data-scroll'));
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

renderVouchers();
renderHighlights();
renderTabs();
renderGrid();
