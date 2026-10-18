/* ==========================================================================
   TRANG CHỦ (index.html)
   ========================================================================== */

/* ---------- 1. Hero carousel ---------- */
const HeroCarousel = {
  current: 0,
  total: 3,
  timer: null,

  show(index) {
    this.current = index;
    document.querySelectorAll('[data-slide]').forEach(function (el) {
      const active = Number(el.getAttribute('data-slide')) === index;
      el.classList.toggle('hb-opacity-100', active);
      el.classList.toggle('hb-z-10', active);
      el.classList.toggle('hb-opacity-0', !active);
      el.classList.toggle('hb-z-0', !active);
    });
    document.querySelectorAll('[data-dot]').forEach(function (el) {
      const active = Number(el.getAttribute('data-dot')) === index;
      el.classList.toggle('hb-bg-pink-400', active);
      el.classList.toggle('hb-w-8', active);
      el.classList.toggle('hb-bg-white-50', !active);
      el.classList.toggle('hb-hover-bg-pink-300-70', !active);
      el.classList.toggle('hb-w-2_5', !active);
    });
    // Tự động chuyển slide sau 6 giây
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.next(), 6000);
  },
  prev() { this.show(this.current === 0 ? this.total - 1 : this.current - 1); },
  next() { this.show(this.current === this.total - 1 ? 0 : this.current + 1); },

  init() {
    document.getElementById('hero-prev').addEventListener('click', () => this.prev());
    document.getElementById('hero-next').addEventListener('click', () => this.next());
    document.querySelectorAll('[data-dot]').forEach(el => {
      el.addEventListener('click', () => this.show(Number(el.getAttribute('data-dot'))));
    });
    this.show(0);
  }
};

/* ---------- 2. Flash sale ---------- */
function initFlashSale() {
  // Đồng hồ đếm ngược: kết thúc 23:59:59 sau 2 ngày
  const end = new Date();
  end.setDate(end.getDate() + 2);
  end.setHours(23, 59, 59, 0);
  const pad = n => String(n).padStart(2, '0');
  const tick = function () {
    const diff = Math.max(0, end.getTime() - Date.now());
    document.getElementById('fs-days').textContent = pad(Math.floor(diff / (1000 * 60 * 60 * 24)));
    document.getElementById('fs-hours').textContent = pad(Math.floor((diff / (1000 * 60 * 60)) % 24));
    document.getElementById('fs-minutes').textContent = pad(Math.floor((diff / (1000 * 60)) % 60));
    document.getElementById('fs-seconds').textContent = pad(Math.floor((diff / 1000) % 60));
  };
  tick();
  setInterval(tick, 1000);

  // 5 sản phẩm đầu tiên
  const products = PRODUCTS.slice(0, 5);
  setHTML(document.getElementById('flash-sale-grid'), products.map(function (product) {
    const origPrice = getOrigPrice(product);
    const discountPercent = getDiscountPercent(product);
    return `
      <a href="${productUrl(product.id)}" class="hb-group hb-bg-white d-block hb-rounded-xl overflow-hidden hb-shadow-sm hb-hover-shadow-md hb-transition-shadow position-relative">
        <div class="position-relative overflow-hidden hb-bg-white hb-aspect-3-4 flex-shrink-0">
          <img src="${getImageUrl(product.image)}" alt="${escapeHtml(product.name)}" class="position-absolute hb-inset-0 w-100 h-100 object-fit-cover hb-transition-transform hb-duration-300 hb-group-hover-scale-105" onerror="imgFallback(this)">
          ${discountPercent > 0 ? `
          <span class="position-absolute hb-top-2 hb-right-2 hb-bg-rose-500 text-white hb-text-10px hb-font-extrabold hb-px-2 hb-py-0_5 rounded-pill hb-shadow-sm hb-z-10">
            -${discountPercent}%
          </span>` : ''}
        </div>
        <div class="hb-p-3_5">
          <h3 class="hb-text-gray-900 hb-group-hover-text-rose-600 hb-transition-colors hb-text-15px fw-bold hb-mb-1_5 text-truncate">
            ${escapeHtml(product.name)}
          </h3>
          <div class="d-flex align-items-baseline gap-2 flex-wrap">
            <span class="hb-text-rose-600 hb-font-extrabold hb-text-base">
              ${formatVND(product.price)}₫
            </span>
            <span class="hb-text-gray-400 text-decoration-line-through hb-text-xs fw-medium">
              ${formatVND(origPrice)}₫
            </span>
          </div>
        </div>
      </a>`;
  }).join(''));
}

/* ---------- 3. Danh mục & thương hiệu nổi bật ---------- */
function categoryImageUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return CLOUDINARY_BASE_URL + '/' + path;
}

function initCategoriesAndBrands() {
  setHTML(document.getElementById('category-grid'), CATEGORIES.map(cat => `
    <a href="${url('/products?cat=' + encodeURIComponent(cat.name))}" class="d-flex flex-column align-items-center hb-gap-2_5 hb-group hb-py-3 hb-px-1 hb-rounded-2xl hb-hover-bg-rose-50-50 hb-transition-colors">
      <div class="hb-w-20 hb-h-20 d-flex align-items-center justify-content-center hb-bg-white rounded-pill hb-shadow-sm hb-border hb-border-gray-100 hb-group-hover-border-rose-200 hb-group-hover-shadow-md hb-transition-all">
        <img src="${categoryImageUrl(cat.banner)}" alt="${escapeHtml(cat.name)}" class="hb-w-14 hb-h-14 object-fit-contain hb-group-hover-scale-110 hb-transition-transform hb-duration-300">
      </div>
      <span class="hb-text-sm hb-font-semibold text-center hb-text-gray-800 hb-group-hover-text-rose-600 hb-transition-colors hb-leading-tight">
        ${escapeHtml(cat.name)}
      </span>
    </a>`).join(''));

  setHTML(document.getElementById('brand-mini-grid'), BRANDS.slice(0, 9).map(b => `
    <div class="hb-bg-white hb-rounded p-1 d-flex align-items-center justify-content-center hb-h-8">
      <img src="${categoryImageUrl(b.logo)}" alt="${escapeHtml(b.name)}" class="w-100 h-100 object-fit-contain">
    </div>`).join(''));

  setHTML(document.getElementById('brand-grid'), BRANDS.map(brand => `
    <a href="${url('/products')}" class="d-flex flex-column align-items-center justify-content-center hb-bg-white hb-hover-bg-rose-50 hb-hover-shadow-md hb-hover-shadow-pink-100 hb-border hb-border-pink-100 hb-rounded-xl p-2 hb-aspect-square hb-group hb-transition-all hb-duration-200" title="${escapeHtml(brand.name)}">
      <img src="${categoryImageUrl(brand.logo)}" alt="${escapeHtml(brand.name)}" class="w-100 h-100 object-fit-contain hb-group-hover-scale-110 hb-transition-transform hb-duration-300">
    </a>`).join(''));
}

/* ---------- 4. Hàng mới về ---------- */
function initNewArrivals(limit) {
  const products = PRODUCTS.slice(0, limit || 8);
  setHTML(document.getElementById('new-arrivals-grid'), products.map(function (product) {
    const origPrice = getOrigPrice(product);
    const discountPercent = getDiscountPercent(product);
    const primaryImg = getImageUrl(product.image || product.thumbnail || (product.images && product.images[0]) || '');
    const secondImg = product.images && product.images.length > 1 && product.images[1] !== (product.image || product.thumbnail)
      ? getImageUrl(product.images[1])
      : null;
    const name = escapeHtml(product.name);

    return `
      <a href="${productUrl(product.id)}" class="hb-group hb-cursor-pointer hb-bg-white d-block hb-rounded-2xl overflow-hidden hb-shadow-sm hb-hover-shadow-md hb-transition-all hb-border hb-border-gray-100 position-relative">
        <div class="position-relative overflow-hidden hb-bg-white hb-aspect-3-4 flex-shrink-0">
          ${secondImg ? `
          <img src="${primaryImg}" alt="${name}" class="position-absolute hb-inset-0 w-100 h-100 object-fit-cover hb-transition-opacity hb-duration-500 hb-ease-in-out hb-opacity-100 hb-group-hover-opacity-0" onerror="imgFallback(this)">
          <img src="${secondImg}" alt="${name} (back view)" class="position-absolute hb-inset-0 w-100 h-100 object-fit-cover hb-transition-opacity hb-duration-500 hb-ease-in-out hb-opacity-0 hb-group-hover-opacity-100" onerror="imgFallback(this)">` : `
          <img src="${primaryImg}" alt="${name}" class="w-100 h-100 object-fit-cover hb-transition-transform hb-duration-500 hb-ease-in-out hb-group-hover-scale-105" onerror="imgFallback(this)">`}
          ${discountPercent > 0 ? `
          <span class="position-absolute hb-top-3 hb-right-3 hb-bg-rose-500 text-white hb-text-11px hb-font-extrabold hb-px-2_5 hb-py-0_5 rounded-pill hb-shadow-md hb-z-10">
            -${discountPercent}%
          </span>` : ''}
          <div class="position-absolute hb-inset-x-0 hb-bottom-0 p-3 hb-translate-y-full hb-group-hover-translate-y-0 hb-transition-transform hb-duration-300">
            <button class="w-100 hb-bg-rose-500 hb-hover-bg-rose-600 text-white d-flex align-items-center justify-content-center gap-2 hb-py-3 hb-font-bold text-uppercase hb-text-sm rounded-pill hb-transition-colors hb-shadow-md hb-cursor-pointer">
              ${icon('BsCartPlus', 18)} Thêm vào giỏ
            </button>
          </div>
        </div>
        <div class="p-3">
          <h3 class="hb-text-gray-900 hb-group-hover-text-rose-600 hb-transition-colors hb-text-15px fw-bold hb-mb-1_5 text-truncate">
            ${name}
          </h3>
          <div class="d-flex align-items-baseline gap-2 flex-wrap">
            <span class="hb-text-rose-600 hb-font-extrabold hb-text-base hb-md-text-lg">
              ${formatVND(product.price)}₫
            </span>
            <span class="hb-text-gray-400 text-decoration-line-through hb-text-xs hb-md-text-sm fw-medium">
              ${formatVND(origPrice)}₫
            </span>
          </div>
        </div>
      </a>`;
  }).join(''));
}

/* ---------- Khởi tạo ---------- */
initLayout();
HeroCarousel.init();
initFlashSale();
initCategoriesAndBrands();
initNewArrivals(8);
