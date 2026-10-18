/* ==========================================================================
   CHI TIẾT SẢN PHẨM (product-detail.html?id=...)
   ========================================================================== */
initLayout();

const productId = new URLSearchParams(location.search).get('id');
const root = document.getElementById('product-detail-root');

/* ---------- Tìm sản phẩm & chuẩn bị danh sách ảnh ---------- */
function findProduct(id) {
  const found = PRODUCTS.find(p => String(p.id) === id || p.slug === id);
  if (!found) return null;
  const imageList = [];
  if (found.images && Array.isArray(found.images)) {
    found.images.forEach(img => {
      const u = getImageUrl(img);
      if (u && !imageList.includes(u)) imageList.push(u);
    });
  }
  if (imageList.length === 0 && found.image) imageList.push(getImageUrl(found.image));
  if (imageList.length === 0 && found.thumbnail) imageList.push(getImageUrl(found.thumbnail));
  if (imageList.length === 0) imageList.push(DEFAULT_PLACEHOLDER);
  return Object.assign({}, found, { id: String(found.id), images: imageList });
}

const product = findProduct(productId);

/* ---------- Không tìm thấy ---------- */
function renderNotFound() {
  replaceWithHTML(root, `
    <div class="hb-bg-white text-black min-vh-100 d-flex flex-column align-items-center justify-content-center text-center hb-py-12 hb-pt-28">
      <h2 class="hb-text-2xl fw-bold hb-mb-4">404 - Không tìm thấy sản phẩm</h2>
      <p class="hb-text-gray-600 hb-mb-6">Sản phẩm mỹ phẩm bạn đang tìm kiếm không tồn tại hoặc đã ngừng kinh doanh.</p>
      <a href="${url('/products')}" class="hb-bg-rose-500 text-white hb-px-6 hb-py-3 fw-bold text-uppercase hb-rounded-lg hb-hover-bg-rose-600 hb-transition-colors">
        Quay lại cửa hàng
      </a>
    </div>`);
}

/* ---------- Thư viện ảnh (ProductGallery) ---------- */
let activeImage = 0;
function galleryHTML(images, name, discountPercent, inStock) {
  return `
    <div id="product-gallery" class="hb-lg-w-1-2 d-flex flex-column gap-3">
      <div class="position-relative w-100 hb-aspect-square hb-bg-gray-50 hb-rounded-2xl hb-border hb-border-gray-200 d-flex align-items-center justify-content-center p-3">
        <img src="${images[activeImage] || DEFAULT_PLACEHOLDER}" alt="${name}" class="w-100 h-100 object-fit-contain hb-transition-transform hb-duration-300 hb-hover-scale-105" onerror="imgFallback(this)">
        ${discountPercent > 0 ? `
        <span class="position-absolute hb-top-4 hb-left-4 hb-bg-rose-500 text-white hb-font-bold hb-text-xs text-uppercase hb-px-2_5 hb-py-1 hb-rounded-md hb-shadow-sm">
          -${discountPercent}%
        </span>` : ''}
        <span class="position-absolute hb-top-4 hb-right-4 hb-bg-emerald-50 hb-text-emerald-700 hb-font-medium hb-text-xs hb-px-2_5 hb-py-1 hb-rounded-md hb-border hb-border-emerald-200">
          ${inStock !== false ? 'Còn hàng' : 'Tạm hết'}
        </span>
      </div>

      ${images.length > 1 ? `
      <div class="d-grid hb-grid-cols-4 hb-sm-grid-cols-5 hb-gap-3">
        ${images.map((img, idx) => `
        <button type="button" data-thumb="${idx}" class="hb-aspect-square hb-bg-gray-50 hb-rounded-xl hb-border p-1 overflow-hidden hb-transition-all hb-cursor-pointer d-flex align-items-center justify-content-center flex-shrink-0 ${activeImage === idx ? 'hb-border-rose-500 hb-ring-2 hb-ring-rose-200 hb-shadow-sm' : 'hb-border-gray-200 hb-hover-border-gray-400 hb-opacity-70 hb-hover-opacity-100'}">
          <img src="${img || DEFAULT_PLACEHOLDER}" alt="${name} ${idx + 1}" class="w-100 h-100 object-fit-contain" onerror="imgFallback(this)">
        </button>`).join('')}
      </div>` : ''}
    </div>`;
}
function renderGallery() {
  const el = replaceWithHTML(document.getElementById('product-gallery'),
    galleryHTML(product.images, escapeHtml(product.name), getDiscountPercent(product), product.inStock));
  el.querySelectorAll('[data-thumb]').forEach(b => b.addEventListener('click', function () {
    activeImage = Number(b.getAttribute('data-thumb'));
    renderGallery();
  }));
}

/* ---------- Thông tin sản phẩm (ProductInfo) ---------- */
function infoHTML(p, discountPercent) {
  const stars = [0, 1, 2, 3, 4].map(i =>
    icon('BsStarFill', 14, i < Math.floor(p.rating || 5) ? 'hb-text-amber-400' : 'hb-text-gray-200')).join('');
  return `
    <div class="hb-lg-w-1-2 d-flex flex-column">
      <div class="d-flex flex-wrap align-items-center hb-gap-3 hb-mb-2">
        ${p.brand ? `
        <span class="hb-text-xs hb-font-bold text-uppercase hb-tracking-wider hb-text-rose-600 hb-bg-rose-50 hb-px-3 hb-py-1 rounded-pill hb-border hb-border-rose-100">
          ${escapeHtml(p.brand)}
        </span>` : ''}
        ${p.sku ? `<span class="hb-text-xs hb-text-gray-400 hb-font-mono">Mã SP: ${escapeHtml(p.sku)}</span>` : ''}
      </div>

      <h1 class="hb-text-2xl hb-sm-text-3xl hb-font-bold hb-text-gray-900 hb-leading-snug hb-mb-3">${escapeHtml(p.name)}</h1>

      <div class="d-flex align-items-center gap-2 hb-mb-5 hb-text-sm">
        <div class="d-flex hb-text-amber-400">
          ${stars}
        </div>
        <span class="fw-bold hb-text-gray-900">${p.rating || 4.8}</span>
        <span class="hb-text-gray-400">|</span>
        <span class="hb-text-gray-500 text-decoration-underline hb-cursor-pointer hb-hover-text-rose-600">${p.reviewCount || 120} đánh giá</span>
        <span class="hb-text-gray-400">|</span>
        <span class="hb-text-emerald-600 hb-text-xs fw-medium hb-bg-emerald-50 hb-px-2 hb-py-0_5 hb-rounded">Chính hãng 100%</span>
      </div>

      <div class="hb-bg-rose-50-40 p-3 hb-rounded-xl hb-border hb-border-rose-100 hb-mb-6 d-flex flex-wrap align-items-baseline hb-gap-3">
        <span class="hb-text-3xl hb-font-extrabold hb-text-rose-600">${formatVND(p.price)}₫</span>
        <span class="hb-text-base hb-text-gray-400 text-decoration-line-through">
          ${formatVND(getOrigPrice(p))}₫
        </span>
        ${discountPercent > 0 ? `
        <span class="hb-text-xs fw-bold hb-text-rose-700 hb-bg-rose-100 hb-px-2 hb-py-0_5 rounded-pill">Tiết kiệm ${discountPercent}%</span>` : ''}
      </div>

      ${p.capacity ? `
      <div class="hb-mb-6 d-flex align-items-center hb-gap-3">
        <span class="hb-text-xs hb-font-semibold text-uppercase hb-tracking-wider hb-text-gray-700">Dung tích / Quy cách:</span>
        <span class="hb-text-xs hb-font-bold hb-text-gray-900 hb-bg-gray-100 hb-border hb-border-gray-300 hb-px-3 hb-py-1_5 hb-rounded-lg">${escapeHtml(p.capacity)}</span>
      </div>` : ''}

      ${p.benefits && p.benefits.length > 0 ? `
      <div class="hb-mb-6 p-3 hb-rounded-xl hb-bg-gray-50 hb-border hb-border-gray-200">
        <h4 class="hb-text-xs text-uppercase hb-font-bold hb-text-gray-800 hb-tracking-wider hb-mb-2 d-flex align-items-center hb-gap-1_5">
          ${icon('BsStars', null, 'hb-text-rose-500')} Hiệu quả nổi bật:
        </h4>
        <ul class="hb-space-y-1_5 hb-text-xs hb-sm-text-sm hb-text-gray-600">
          ${p.benefits.slice(0, 3).map(benefit => `
          <li class="d-flex align-items-start gap-2">
            ${icon('BsCheckCircleFill', 13, 'hb-text-rose-500 hb-mt-0_5 flex-shrink-0')}
            <span>${escapeHtml(benefit)}</span>
          </li>`).join('')}
        </ul>
      </div>` : ''}

      <div class="hb-mb-6">
        <label class="d-block hb-text-xs hb-font-bold text-uppercase hb-tracking-wider hb-text-gray-700 hb-mb-2">Số lượng:</label>
        <div class="d-flex align-items-center gap-3">
          <div class="d-flex align-items-center hb-border hb-border-gray-300 hb-rounded-lg overflow-hidden hb-bg-white hb-shadow-2xs">
            <button type="button" id="qty-minus" class="hb-w-10 hb-h-10 d-flex align-items-center justify-content-center hb-text-lg fw-bold hb-text-gray-600 hb-hover-bg-gray-100 hb-transition-colors">-</button>
            <input type="number" id="qty-input" min="1" max="99" value="1" class="hb-w-12 hb-h-10 text-center hb-text-sm hb-font-semibold hb-border-x hb-border-gray-200 hb-focus-outline-none">
            <button type="button" id="qty-plus" class="hb-w-10 hb-h-10 d-flex align-items-center justify-content-center hb-text-lg fw-bold hb-text-gray-600 hb-hover-bg-gray-100 hb-transition-colors">+</button>
          </div>
          <span class="hb-text-xs hb-text-gray-500">(Còn ${p.inStock !== false ? 'sẵn hàng tại kho' : 'hết hàng'})</span>
        </div>
      </div>

      <div class="d-grid hb-grid-cols-1 hb-sm-grid-cols-2 hb-gap-3 hb-mb-6">
        <button type="button" id="btn-add-cart" class="w-100 hb-bg-rose-50 hb-hover-bg-rose-100 hb-text-rose-600 hb-border hb-border-rose-300 hb-font-bold hb-py-3_5 hb-px-4 hb-rounded-xl text-uppercase hb-tracking-wider hb-transition-all d-flex justify-content-center align-items-center gap-2 hb-text-sm hb-shadow-sm">
          ${icon('BsCartPlus', 18)} Thêm Vào Giỏ
        </button>
        <button type="button" id="btn-buy-now" class="w-100 hb-bg-rose-500 hb-hover-bg-rose-600 text-white hb-font-bold hb-py-3_5 hb-px-4 hb-rounded-xl text-uppercase hb-tracking-wider hb-transition-all d-flex justify-content-center align-items-center gap-2 hb-text-sm hb-shadow-md hb-shadow-rose-200">
          ${icon('BsBagCheck', 18)} Mua Ngay
        </button>
      </div>

      <div class="d-grid hb-grid-cols-3 gap-2 pt-3 hb-border-t hb-border-gray-200 text-center">
        <div class="p-2">${icon('BsShieldCheck', 20, 'hb-text-rose-500 hb-mx-auto hb-mb-1')}<p class="hb-text-11px fw-semibold hb-text-gray-800">100% Chính Hãng</p></div>
        <div class="p-2 hb-border-x hb-border-gray-100">${icon('BsTruck', 20, 'hb-text-rose-500 hb-mx-auto hb-mb-1')}<p class="hb-text-11px fw-semibold hb-text-gray-800">Giao Toàn Quốc</p></div>
        <div class="p-2">${icon('BsArrowRepeat', 20, 'hb-text-rose-500 hb-mx-auto hb-mb-1')}<p class="hb-text-11px fw-semibold hb-text-gray-800">Đổi Trả 7 Ngày</p></div>
      </div>
    </div>`;
}

/* ---------- Tabs thông tin (ProductTabs) ---------- */
let activeInfoTab = 'benefits';
function tabButton(tab, label) {
  return `<button data-tab="${tab}" class="hb-px-4 hb-sm-px-6 hb-py-3 hb-font-bold text-uppercase hb-tracking-wider hb-text-xs hb-sm-text-sm hb-transition-all hb-border-b-2 hb-cursor-pointer ${activeInfoTab === tab ? 'hb-border-rose-500 hb-text-rose-600 hb-bg-rose-50-40 hb-rounded-t-lg' : 'hb-border-transparent hb-text-gray-500 hb-hover-text-gray-900'}">${label}</button>`;
}
function tabContentHTML(p) {
  if (activeInfoTab === 'benefits') {
    return `
      <div class="hb-space-y-6">
        <div>
          <h3 class="hb-text-lg fw-bold hb-text-gray-900 hb-mb-3 d-flex align-items-center gap-2">${icon('BsPatchCheck', null, 'hb-text-rose-500')} Mô tả sản phẩm</h3>
          <p class="hb-text-sm hb-sm-text-base hb-text-gray-600 hb-leading-relaxed hb-whitespace-pre-line hb-bg-gray-50-60 hb-p-5 hb-rounded-xl hb-border hb-border-gray-200">${escapeHtml(p.description || 'Thông tin mô tả sản phẩm đang được cập nhật.')}</p>
        </div>
        ${p.benefits && p.benefits.length > 0 ? `
        <div>
          <h3 class="hb-text-lg fw-bold hb-text-gray-900 hb-mb-3 d-flex align-items-center gap-2">${icon('BsStars', null, 'hb-text-rose-500')} Hiệu quả &amp; Lợi ích</h3>
          <div class="d-grid hb-grid-cols-1 hb-sm-grid-cols-2 hb-gap-3">
            ${p.benefits.map(benefit => `
            <div class="d-flex align-items-start hb-gap-3 p-3 hb-rounded-xl hb-border hb-border-rose-100 hb-bg-rose-50-30">
              ${icon('BsCheckCircleFill', 16, 'hb-text-rose-500 hb-mt-1 flex-shrink-0')}
              <span class="hb-text-xs hb-sm-text-sm hb-text-gray-800 hb-font-medium hb-leading-relaxed">${escapeHtml(benefit)}</span>
            </div>`).join('')}
          </div>
        </div>` : ''}
      </div>`;
  }
  if (activeInfoTab === 'ingredients') {
    return `
      <div class="hb-space-y-6">
        <div>
          <h3 class="hb-text-lg fw-bold hb-text-gray-900 hb-mb-3 d-flex align-items-center gap-2">${icon('BsStars', null, 'hb-text-rose-500')} Thành phần hoạt chất nổi bật</h3>
          ${p.keyIngredients && p.keyIngredients.length > 0 ? `
          <div class="d-flex flex-wrap hb-gap-2_5">
            ${p.keyIngredients.map(ingredient => `
            <span class="px-3 py-2 hb-bg-pink-50 hb-border hb-border-pink-200 hb-text-rose-700 hb-text-xs hb-sm-text-sm hb-rounded-xl hb-font-medium hb-shadow-2xs">
              ✦ ${escapeHtml(ingredient)}
            </span>`).join('')}
          </div>` : `
          <p class="hb-text-sm hb-text-gray-500 fst-italic">Thành phần chi tiết đang được cập nhật.</p>`}
        </div>
      </div>`;
  }
  if (activeInfoTab === 'usage') {
    return `
      <div class="hb-space-y-6">
        <div>
          <h3 class="hb-text-lg fw-bold hb-text-gray-900 hb-mb-3 d-flex align-items-center gap-2">${icon('BsCheckCircleFill', null, 'hb-text-rose-500')} Cách dùng chi tiết</h3>
          <div class="hb-bg-rose-50-40 hb-p-5 hb-rounded-xl hb-border hb-border-rose-200-80 hb-text-sm hb-sm-text-base hb-text-gray-800 hb-leading-relaxed">
            ${escapeHtml(p.usage || 'Lấy một lượng vừa đủ sản phẩm, thoa đều lên da và mát-xa nhẹ nhàng.')}
          </div>
        </div>
      </div>`;
  }
  // Chính sách: Bảo hành + Đổi trả + Giao hàng
  return `
      <div class="hb-space-y-6">
        ${POLICIES.warranty.html}
        ${POLICIES.return.html}
        ${POLICIES.shipping.html}
      </div>`;
}
function renderTabs() {
  const html = `
    <div id="product-tabs" class="hb-mt-16 hb-pt-8 hb-border-t hb-border-gray-200">
      <div class="d-flex flex-wrap justify-content-center hb-border-b hb-border-gray-200 hb-mb-8 hb-gap-2 hb-sm-gap-4">
        ${tabButton('benefits', 'Công dụng nổi bật')}
        ${tabButton('ingredients', 'Thành phần chính')}
        ${tabButton('usage', 'Hướng dẫn sử dụng')}
        ${tabButton('policy', 'Chính sách &amp; Bảo hành')}
      </div>

      <div class="hb-max-w-4xl mx-auto hb-text-gray-700 hb-leading-relaxed">
        ${tabContentHTML(product)}
      </div>
    </div>`;
  const el = replaceWithHTML(document.getElementById('product-tabs'), html);
  el.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', function () {
    activeInfoTab = b.getAttribute('data-tab');
    renderTabs();
  }));
}

/* ---------- Sản phẩm liên quan (RelatedProducts) ---------- */
function relatedCardHTML(p) {
  const origPrice = getOrigPrice(p);
  const discountPercent = getDiscountPercent(p);
  const primaryImg = getImageUrl(p.image || p.thumbnail || (p.images && p.images[0]) || '');
  const secondImg = p.images && p.images.length > 1 && p.images[1] !== (p.image || p.thumbnail)
    ? getImageUrl(p.images[1])
    : null;
  const name = escapeHtml(p.name);
  return `
    <a href="${productUrl(p.id)}" class="hb-bg-white hb-rounded-lg overflow-hidden hb-border hb-border-gray-200 hb-hover-shadow-lg hb-transition-shadow hb-group d-flex flex-column position-relative">
      <div class="position-relative overflow-hidden hb-aspect-3-4 hb-bg-gray-100 flex-shrink-0">
        ${secondImg ? `
        <img src="${primaryImg}" alt="${name}" class="position-absolute hb-inset-0 w-100 h-100 object-fit-cover hb-transition-opacity hb-duration-500 hb-ease-in-out hb-opacity-100 hb-group-hover-opacity-0" onerror="imgFallback(this)">
        <img src="${secondImg}" alt="${name} (back view)" class="position-absolute hb-inset-0 w-100 h-100 object-fit-cover hb-transition-opacity hb-duration-500 hb-ease-in-out hb-opacity-0 hb-group-hover-opacity-100" onerror="imgFallback(this)">` : `
        <img src="${primaryImg}" alt="${name}" class="w-100 h-100 object-fit-cover hb-transition-transform hb-duration-500 hb-ease-in-out hb-group-hover-scale-105" onerror="imgFallback(this)">`}
        ${discountPercent > 0 ? `
        <span class="position-absolute hb-top-2_5 hb-right-2_5 hb-bg-rose-500 text-white hb-text-11px hb-font-extrabold hb-px-2 hb-py-0_5 rounded-pill hb-shadow-md hb-z-10">
          -${discountPercent}%
        </span>` : ''}
      </div>
      <div class="p-3 hb-flex-1 d-flex flex-column">
        <h3 class="hb-font-bold hb-text-gray-900 hb-mb-2 text-truncate hb-text-sm text-uppercase hb-tracking-wide">${name}</h3>
        <div class="d-flex align-items-baseline gap-2 hb-mt-auto flex-wrap">
          <span class="hb-text-rose-600 hb-font-extrabold hb-text-lg">
            ${formatVND(p.price)}₫
          </span>
          <span class="hb-text-gray-400 text-decoration-line-through hb-text-xs fw-medium">
            ${formatVND(origPrice)}₫
          </span>
        </div>
      </div>
    </a>`;
}
function relatedHTML(current) {
  if (!current.category) return '';
  const related = PRODUCTS
    .filter(p => p.category === current.category && String(p.id) !== String(current.id))
    .sort(() => 0.5 - Math.random()) // Xáo trộn
    .slice(0, 4);
  if (related.length === 0) return '';
  return `
    <div class="hb-mt-20 pt-5 hb-border-t hb-border-gray-200">
      <h2 class="hb-text-2xl hb-font-bold text-center hb-mb-10 text-uppercase hb-tracking-wider">Có thể bạn cũng thích</h2>
      <div class="d-grid hb-grid-cols-2 hb-md-grid-cols-4 gap-4">
        ${related.map(relatedCardHTML).join('')}
      </div>
    </div>`;
}

/* ---------- Toast "Đã thêm vào giỏ" ---------- */
let toastTimer = null;
function showToast() {
  let toast = document.getElementById('add-toast');
  if (!toast) {
    toast = createFromHTML(`
      <div id="add-toast" class="position-fixed hb-top-24 hb-right-4 hb-sm-right-8 hb-z-50 hb-bg-neutral-900 text-white hb-px-5 hb-py-3 hb-rounded-xl hb-shadow-2xl d-flex align-items-center hb-gap-3 hb-border hb-border-neutral-700 hb-animate-bounce">
        ${icon('BsCheckCircleFill', 18, 'hb-text-emerald-400')}
        <div class="hb-text-xs hb-sm-text-sm">
          <p class="fw-semibold">Đã thêm vào giỏ hàng!</p>
        </div>
      </div>`);
    const bc = document.querySelector('#product-detail-root nav');
    bc.after(toast);
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.remove(); }, 3000);
}

/* ---------- Render trang ---------- */
function render() {
  if (!product) { renderNotFound(); return; }
  const discountPercent = getDiscountPercent(product);

  const breadcrumbItems = [
    { label: 'Trang chủ', link: '/' },
    { label: 'Sản phẩm', link: '/products' }
  ];
  if (product.category) breadcrumbItems.push({ label: product.category });
  if (product.subCategory) breadcrumbItems.push({ label: product.subCategory });
  breadcrumbItems.push({ label: product.name });

  setHTML(root, `
    <div class="hb-container mx-auto hb-px-4 hb-sm-px-6 hb-lg-px-8 hb-max-w-7xl">
      ${breadcrumbHTML(breadcrumbItems)}

      <div class="d-flex hb-flex-col hb-lg-flex-row hb-gap-10 hb-lg-gap-14">
        <div id="product-gallery"></div>
        ${infoHTML(product, discountPercent)}
      </div>

      <div id="product-tabs"></div>

      <div class="hb-mt-16">
        ${relatedHTML(product)}
      </div>
    </div>`);

  renderGallery();
  renderTabs();

  // Số lượng
  let quantity = 1;
  const qtyInput = document.getElementById('qty-input');
  const setQty = q => { quantity = q; qtyInput.value = q; };
  document.getElementById('qty-minus').addEventListener('click', () => setQty(Math.max(1, Math.min(99, quantity - 1))));
  document.getElementById('qty-plus').addEventListener('click', () => setQty(Math.max(1, Math.min(99, quantity + 1))));
  qtyInput.addEventListener('input', function () {
    const val = parseInt(qtyInput.value, 10);
    if (!isNaN(val) && val >= 1) setQty(Math.min(99, val));
    else if (qtyInput.value === '') setQty(1);
  });

  // Thêm vào giỏ / Mua ngay
  document.getElementById('btn-add-cart').addEventListener('click', function () {
    Cart.add(product, product.capacity || 'Tiêu chuẩn', quantity);
    showToast();
  });
  document.getElementById('btn-buy-now').addEventListener('click', function () {
    Cart.add(product, product.capacity || 'Tiêu chuẩn', quantity);
    Cart.open();
  });
}

render();
