/* ==========================================================================
   DANH SÁCH SẢN PHẨM (products.html)
   Lọc theo danh mục (?cat=), thương hiệu (?brand=), mức giá, sắp xếp, phân trang
   ========================================================================== */
initLayout();

const PRODUCTS_PER_PAGE = 12;

const state = {
  activeCategory: 'all',
  selectedBrand: 'all',
  priceFilter: 'all',
  sortBy: 'newest',
  currentPage: 1,
  openAccordion: { csd: true, toc: false, trangdiem: false, price: true }
};

// Đọc bộ lọc từ URL
(function readUrl() {
  const params = new URLSearchParams(location.search);
  state.activeCategory = params.get('cat') || 'all';
  state.selectedBrand = params.get('brand') || 'all';
})();

// Danh sách thương hiệu có trong sản phẩm
const availableBrands = (function () {
  const set = new Set();
  PRODUCTS.forEach(p => {
    if (p.brand && typeof p.brand === 'string') {
      const trimmed = p.brand.trim();
      if (trimmed) set.add(trimmed);
    }
  });
  return Array.from(set).sort();
})();

function updateUrl() {
  const params = new URLSearchParams();
  if (state.activeCategory !== 'all') params.set('cat', state.activeCategory);
  if (state.selectedBrand !== 'all') params.set('brand', state.selectedBrand);
  const qs = params.toString();
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
}

function getFilteredProducts() {
  let result = PRODUCTS.slice();
  if (state.activeCategory !== 'all') result = result.filter(p => p.category === state.activeCategory);
  if (state.selectedBrand !== 'all') result = result.filter(p => p.brand && p.brand.trim() === state.selectedBrand);

  if (state.priceFilter === 'under200') result = result.filter(p => p.price < 200000);
  else if (state.priceFilter === '200to500') result = result.filter(p => p.price >= 200000 && p.price <= 500000);
  else if (state.priceFilter === 'above500') result = result.filter(p => p.price > 500000);

  if (state.sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
  else if (state.sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
  return result;
}

/* ---------- Breadcrumb ---------- */
function renderBreadcrumb() {
  const items = [{ label: 'Trang chủ', link: '/' }];
  if (state.activeCategory === 'all' && state.selectedBrand === 'all') {
    items.push({ label: 'Sản phẩm' });
  } else {
    items.push({ label: 'Sản phẩm', link: '/products', action: 'reset' });
    if (state.activeCategory !== 'all') items.push({ label: state.activeCategory });
    if (state.selectedBrand !== 'all') items.push({ label: 'Thương hiệu: ' + state.selectedBrand });
  }
  const el = replaceWithHTML(document.getElementById('products-breadcrumb'), breadcrumbHTML(items));
  el.id = 'products-breadcrumb';
  el.querySelectorAll('[data-bc-action="reset"]').forEach(a => a.addEventListener('click', function (e) {
    e.preventDefault();
    state.activeCategory = 'all';
    state.selectedBrand = 'all';
    state.currentPage = 1;
    updateUrl();
    renderAll();
  }));
}

/* ---------- Sidebar ---------- */
function categoryButtons(items) {
  return items.map(item => {
    const [val, label] = item.split('|');
    return `
      <li>
        <button data-cat="${escapeHtml(val)}" class="fw-medium hb-transition-colors hb-cursor-pointer text-start ${state.activeCategory === val ? 'hb-text-rose-600 fw-bold' : 'hb-text-gray-600 hb-hover-text-rose-600'}">
          ${escapeHtml(label)}
        </button>
      </li>`;
  }).join('');
}

function accordion(key, title, body, bordered) {
  const open = state.openAccordion[key];
  return `
    <div class="${bordered ? 'hb-border-b hb-border-gray-200' : ''}">
      <button data-accordion="${key}" class="w-100 d-flex justify-content-between align-items-center hb-py-3 hb-px-4 fw-bold text-uppercase hb-text-gray-900 hb-hover-text-rose-600 hb-transition-colors hb-cursor-pointer">
        ${title} ${open ? icon('BsChevronUp') : icon('BsChevronDown')}
      </button>
      <div data-accordion-body="${key}" class="overflow-hidden hb-transition-all hb-duration-300 ${open ? 'hb-max-h-60' : 'hb-max-h-0'}">
        ${body}
      </div>
    </div>`;
}

function renderSidebar() {
  const priceOptions = [
    { id: 'all', label: 'Tất cả' },
    { id: 'under200', label: 'Dưới 200.000₫' },
    { id: '200to500', label: '200.000₫ - 500.000₫' },
    { id: 'above500', label: 'Trên 500.000₫' }
  ];
  const priceOpen = state.openAccordion.price;
  const html = `
<aside id="products-sidebar" class="hb-w-full hb-lg-w-1-4 hb-lg-sticky hb-lg-top-90px align-self-start">
  <h5 class="hb-font-bold text-uppercase hb-mb-4 hb-tracking-wide hb-text-gray-900">Danh Mục</h5>

  <button data-cat="all" class="w-100 text-start hb-font-bold hb-mb-4 py-2 hb-border-b hb-transition-colors hb-cursor-pointer ${state.activeCategory === 'all' ? 'hb-text-rose-600 hb-border-rose-600' : 'hb-text-gray-900 hb-border-gray-200 hb-hover-text-rose-600'}">
    TẤT CẢ SẢN PHẨM
  </button>

  <div class="hb-mb-8 hb-border hb-border-gray-200 hb-bg-white hb-rounded-md">
    ${accordion('csd', 'Chăm Sóc Da', `
        <ul class="hb-px-4 hb-pb-3 hb-space-y-2">
          ${categoryButtons(['Chăm sóc da|Chăm sóc da', 'Chăm sóc da & Cơ thể|Chăm sóc da & Cơ thể', 'Chăm sóc mắt|Chăm sóc mắt', 'Chăm sóc môi|Chăm sóc môi'])}
        </ul>`, true)}
    ${accordion('toc', 'Tóc &amp; Cơ Thể', `
        <ul class="hb-px-4 hb-pb-3 hb-space-y-2">
          ${categoryButtons(['Chăm sóc tóc|Chăm sóc tóc', 'Chăm sóc cơ thể|Chăm sóc cơ thể', 'Chăm sóc cơ thể & Đa năng|Cơ thể & Đa năng', 'Chăm sóc cá nhân & Trẻ em|Cá nhân & Trẻ em'])}
        </ul>`, true)}
    ${accordion('trangdiem', 'Trang Điểm &amp; Hương', `
        <ul class="hb-px-4 hb-pb-3 hb-space-y-2">
          ${categoryButtons(['Trang điểm|Trang điểm', 'Nước hoa|Nước hoa'])}
        </ul>`, false)}
  </div>

  <h5 class="hb-font-bold text-uppercase hb-mb-4 hb-tracking-wide hb-text-gray-900">Lọc Thêm</h5>
  <div class="hb-border hb-border-gray-200 hb-bg-white hb-rounded-md">
    <button data-accordion="price" class="w-100 d-flex justify-content-between align-items-center hb-py-3 hb-px-4 fw-bold text-uppercase hb-text-gray-900 hb-hover-text-rose-600 hb-transition-colors hb-cursor-pointer">
      Mức Giá ${priceOpen ? icon('BsChevronUp') : icon('BsChevronDown')}
    </button>
    <div data-accordion-body="price" class="overflow-hidden hb-transition-all hb-duration-300 ${priceOpen ? 'hb-max-h-60' : 'hb-max-h-0'}">
      <div class="px-3 pb-3 hb-space-y-3">
        ${priceOptions.map(price => `
        <div class="d-flex align-items-center">
          <input type="radio" id="price-${price.id}" name="priceFilter" value="${price.id}" ${state.priceFilter === price.id ? 'checked' : ''} class="hb-w-4 hb-h-4 hb-text-rose-600 hb-accent-rose-600 hb-border-gray-300 hb-focus-ring-rose-500 hb-cursor-pointer">
          <label for="price-${price.id}" class="hb-ml-2 hb-cursor-pointer hb-transition-colors ${state.priceFilter === price.id ? 'hb-text-rose-600 fw-bold' : 'hb-text-gray-600 hb-hover-text-gray-900'}">
            ${price.label}
          </label>
        </div>`).join('')}
      </div>
    </div>
  </div>
</aside>`;
  const el = replaceWithHTML(document.getElementById('products-sidebar'), html);

  el.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => handleCategoryChange(b.getAttribute('data-cat'))));
  el.querySelectorAll('input[name="priceFilter"]').forEach(r => r.addEventListener('change', function () {
    state.priceFilter = r.value;
    state.currentPage = 1;
    renderAll();
  }));
  el.querySelectorAll('[data-accordion]').forEach(function (b) {
    b.addEventListener('click', function () {
      const key = b.getAttribute('data-accordion');
      state.openAccordion[key] = !state.openAccordion[key];
      const open = state.openAccordion[key];
      const body = el.querySelector(`[data-accordion-body="${key}"]`);
      body.classList.toggle('hb-max-h-60', open);
      body.classList.toggle('hb-max-h-0', !open);
      // đổi icon mũi tên
      const svg = b.querySelector('svg');
      const tpl = createFromHTML(open ? icon('BsChevronUp') : icon('BsChevronDown'));
      svg.replaceWith(tpl);
    });
  });
}

function handleCategoryChange(category) {
  state.activeCategory = category;
  state.currentPage = 1;
  updateUrl();
  renderAll();
}

/* ---------- Sắp xếp / thương hiệu ---------- */
function renderSort() {
  const html = `
<div id="products-sort" class="d-flex flex-wrap hb-justify-between hb-sm-justify-end align-items-center hb-gap-4 hb-sm-gap-6 hb-mb-6 pb-3 hb-border-b hb-border-gray-200">
  <div class="d-flex align-items-center hb-gap-2 hb-sm-gap-3">
    <label for="brandSelect" class="hb-text-gray-600 fw-medium text-nowrap hb-text-sm">
      Thương hiệu:
    </label>
    <select id="brandSelect" class="hb-border hb-border-gray-300 hb-text-gray-700 hb-text-sm hb-rounded-md hb-focus-ring-rose-500 hb-focus-border-rose-500 d-block p-2 hb-cursor-pointer hb-outline-none hb-bg-white hb-min-w-150px">
      <option value="all">Tất cả thương hiệu</option>
      ${availableBrands.map(brand => `
      <option value="${escapeHtml(brand)}">
        ${escapeHtml(brand)}
      </option>`).join('')}
    </select>
  </div>

  <div class="d-flex align-items-center hb-gap-2 hb-sm-gap-3">
    <label for="sortSelect" class="hb-text-gray-600 fw-medium text-nowrap hb-text-sm">
      Sắp xếp:
    </label>
    <select id="sortSelect" class="hb-border hb-border-gray-300 hb-text-gray-700 hb-text-sm hb-rounded-md hb-focus-ring-rose-500 hb-focus-border-rose-500 d-block p-2 hb-cursor-pointer hb-outline-none hb-bg-white">
      <option value="newest">Mới nhất</option>
      <option value="price-asc">Giá: Thấp đến Cao</option>
      <option value="price-desc">Giá: Cao đến Thấp</option>
    </select>
  </div>
</div>`;
  const el = replaceWithHTML(document.getElementById('products-sort'), html);
  const brandSelect = el.querySelector('#brandSelect');
  const sortSelect = el.querySelector('#sortSelect');
  brandSelect.value = state.selectedBrand;
  sortSelect.value = state.sortBy;
  brandSelect.addEventListener('change', function () {
    state.selectedBrand = brandSelect.value;
    state.currentPage = 1;
    updateUrl();
    renderAll();
  });
  sortSelect.addEventListener('change', function () {
    state.sortBy = sortSelect.value;
    state.currentPage = 1;
    renderAll();
  });
}

/* ---------- Thẻ sản phẩm (components/Product/ProductCard.tsx) ---------- */
function productCardHTML(product) {
  const origPrice = getOrigPrice(product);
  const discountPercent = getDiscountPercent(product);
  const primaryImg = getImageUrl(product.image || product.thumbnail || (product.images && product.images[0]) || '');
  const secondImg = product.images && product.images.length > 1 && product.images[1] !== (product.image || product.thumbnail)
    ? getImageUrl(product.images[1])
    : null;
  const name = escapeHtml(product.name);
  return `
    <a href="${productUrl(product.id)}" class="hb-bg-white hb-rounded-lg overflow-hidden hb-border hb-border-gray-200 hb-hover-shadow-lg hb-transition-shadow hb-group d-flex flex-column position-relative">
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
        <h3 class="hb-font-bold hb-text-gray-900 hb-mb-2 text-truncate hb-text-sm text-uppercase hb-tracking-wide">
          ${name}
        </h3>
        <div class="d-flex align-items-baseline gap-2 hb-mb-4 flex-wrap">
          <span class="hb-text-rose-600 hb-font-extrabold hb-text-lg">
            ${formatVND(product.price)}₫
          </span>
          <span class="hb-text-gray-400 text-decoration-line-through hb-text-xs fw-medium">
            ${formatVND(origPrice)}₫
          </span>
        </div>
        <button data-add="${product.id}" class="hb-mt-auto w-100 hb-bg-gray-900 hb-hover-bg-rose-600 text-white hb-font-bold hb-py-2_5 hb-rounded text-uppercase hb-text-sm hb-tracking-wider hb-transition-colors d-flex align-items-center justify-content-center gap-2 hb-cursor-pointer">
          ${icon('BsCart')} Thêm
        </button>
      </div>
    </a>`;
}

/* ---------- Danh sách + phân trang ---------- */
function paginationHTML(currentPage, totalPages) {
  if (totalPages <= 1) return '';
  const pages = [];
  const maxVisible = 5;
  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    let start = Math.max(2, currentPage - 1);
    let end = Math.min(totalPages - 1, currentPage + 1);
    if (currentPage <= 2) end = Math.min(4, totalPages - 1);
    if (currentPage >= totalPages - 1) start = Math.max(2, totalPages - 3);
    if (start > 2) pages.push('...');
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push('...');
    pages.push(totalPages);
  }
  return `
<nav class="d-flex justify-content-center align-items-center hb-mt-10 hb-mb-6">
  <ul class="d-flex align-items-center hb-gap-1_5">
    <li>
      <button data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} class="d-flex align-items-center justify-content-center hb-w-10 hb-h-10 hb-rounded-lg hb-text-sm hb-font-medium hb-transition-all hb-duration-200 ${currentPage === 1 ? 'hb-text-gray-300 hb-cursor-not-allowed' : 'hb-text-gray-600 hb-hover-bg-gray-200 hb-hover-text-gray-900'}" aria-label="Trang trước">
        ${icon('BsChevronLeft', null, 'hb-w-4 hb-h-4')}
      </button>
    </li>
    ${pages.map(page => `
    <li>
      ${page === '...' ? `
      <span class="d-flex align-items-center justify-content-center hb-w-10 hb-h-10 hb-text-gray-400 hb-text-sm">
        ...
      </span>` : `
      <button data-page="${page}" class="d-flex align-items-center justify-content-center hb-w-10 hb-h-10 hb-rounded-lg hb-text-sm hb-font-bold hb-transition-all hb-duration-200 ${currentPage === page ? 'hb-bg-gray-900 hb-text-white hb-shadow-md' : 'hb-text-gray-600 hb-hover-bg-gray-200 hb-hover-text-gray-900'}">
        ${page}
      </button>`}
    </li>`).join('')}
    <li>
      <button data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''} class="d-flex align-items-center justify-content-center hb-w-10 hb-h-10 hb-rounded-lg hb-text-sm hb-font-medium hb-transition-all hb-duration-200 ${currentPage === totalPages ? 'hb-text-gray-300 hb-cursor-not-allowed' : 'hb-text-gray-600 hb-hover-bg-gray-200 hb-hover-text-gray-900'}" aria-label="Trang sau">
        ${icon('BsChevronRight', null, 'hb-w-4 hb-h-4')}
      </button>
    </li>
  </ul>
</nav>`;
}

function renderList() {
  const filtered = getFilteredProducts();
  const totalPages = Math.ceil(filtered.length / PRODUCTS_PER_PAGE);
  const start = (state.currentPage - 1) * PRODUCTS_PER_PAGE;
  const paginated = filtered.slice(start, start + PRODUCTS_PER_PAGE);

  const listHTML = filtered.length === 0 ? `
    <div class="text-center hb-py-20 w-100 hb-bg-white hb-rounded-lg hb-border hb-border-gray-200">
      <h5 class="hb-text-gray-500 hb-text-xl fw-medium">Không tìm thấy sản phẩm nào</h5>
      <button id="clear-filters" class="hb-mt-4 hb-text-rose-600 text-decoration-underline fw-medium hb-cursor-pointer">
        Xóa bộ lọc
      </button>
    </div>` : `
    <div class="d-grid hb-grid-cols-2 hb-lg-grid-cols-3 gap-4">
      ${paginated.map(productCardHTML).join('')}
    </div>`;

  const el = document.getElementById('products-list');
  setHTML(el, listHTML + paginationHTML(state.currentPage, totalPages));

  el.querySelectorAll('[data-add]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const product = PRODUCTS.find(p => String(p.id) === b.getAttribute('data-add'));
      Cart.add(product, (product.sizes && product.sizes[0]) || '');
      alert(`Đã thêm "${product.name}" vào giỏ hàng!`);
    });
  });
  el.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.disabled) return;
      state.currentPage = Number(b.getAttribute('data-page'));
      renderList();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  const clear = el.querySelector('#clear-filters');
  if (clear) clear.addEventListener('click', function () {
    state.activeCategory = 'all';
    state.selectedBrand = 'all';
    state.priceFilter = 'all';
    state.currentPage = 1;
    updateUrl();
    renderAll();
  });
}

function renderAll() {
  renderBreadcrumb();
  renderSidebar();
  renderSort();
  renderList();
}

renderAll();
