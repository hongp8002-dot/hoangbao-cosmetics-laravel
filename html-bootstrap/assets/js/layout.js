/* ==========================================================================
   LAYOUT – phần dùng chung cho mọi trang:
   Header (Navbar + menu mobile), Giỏ hàng (CartPanel), Footer + Modal chính sách,
   các nút liên hệ nổi.
   Mỗi trang chỉ cần có:
     <header id="site-header"></header>
     <div id="cart-panel-root"></div>
     <main>...</main>
     <div id="site-footer"></div>
     <div id="floating-contact"></div>
   ========================================================================== */

/* ---------- Hàm tiện ích render ---------- */

/**
 * Chuẩn hóa khoảng trắng giữa các thẻ theo quy tắc của JSX
 * (xuống dòng + thụt lề giữa các thẻ sẽ không tạo ra khoảng trắng thừa)
 */
function cleanJsxText(str) {
  const lines = str.split(/\r\n|\n|\r/);
  if (lines.length === 1) return str;
  let lastNonEmpty = 0;
  for (let i = 0; i < lines.length; i++) if (/[^ \t]/.test(lines[i])) lastNonEmpty = i;
  let result = '';
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].replace(/\t/g, ' ');
    if (i !== 0) line = line.replace(/^[ ]+/, '');
    if (i !== lines.length - 1) line = line.replace(/[ ]+$/, '');
    if (line) {
      if (i !== lastNonEmpty) line += ' ';
      result += line;
    }
  }
  return result;
}
// Phần tử (hoặc cha) có white-space: pre-line / pre-wrap thì giữ nguyên xuống dòng
function keepsWhitespace(el) {
  for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    const c = e.getAttribute('class') || '';
    if (/(^|\s)(hb-)?whitespace-pre/.test(c) || e.hasAttribute('data-keep-ws')) return true;
  }
  return false;
}
function normalizeWhitespace(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function (n) {
    if (!/[\r\n]/.test(n.nodeValue)) return;
    const p = n.parentElement;
    if (!p || /^(SCRIPT|STYLE|PRE|TEXTAREA)$/.test(p.tagName)) return;
    if (/\S/.test(n.nodeValue) && keepsWhitespace(p)) return;
    const cleaned = cleanJsxText(n.nodeValue);
    if (cleaned) n.nodeValue = cleaned; else n.remove();
  });
}

/** Gán HTML vào phần tử + xử lý icon & khoảng trắng */
function setHTML(el, html) {
  el.innerHTML = html;
  normalizeWhitespace(el);
  renderIcons(el);
  return el;
}
/** Thay thế phần tử bằng HTML mới (trả về phần tử mới) */
function replaceWithHTML(el, html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  normalizeWhitespace(tpl.content);
  renderIcons(tpl.content);
  const node = tpl.content.firstElementChild;
  el.replaceWith(node);
  return node;
}
/** Tạo phần tử từ HTML */
function createFromHTML(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  normalizeWhitespace(tpl.content);
  renderIcons(tpl.content);
  return tpl.content.firstElementChild;
}
/** Dùng để đánh dấu chuỗi class động (không ảnh hưởng khi chạy) */
function cx(s) { return s; }
/** Bật/tắt nhiều class cùng lúc: toggleClasses(el, 'a b c', true) */
function toggleClasses(el, classes, on) {
  classes.split(/\s+/).filter(Boolean).forEach(c => el.classList.toggle(c, on));
}

const LOGO = 'assets/img/logo.png';

/* ======================================================================
   NAVBAR
   ====================================================================== */
const Navbar = {
  isMobileMenuOpen: false,
  openDropdown: null,
  isScrolled: false,
  el: null,
  mobileEl: null,

  isActive(path) {
    const cur = location.pathname.split('/').pop() || 'index.html';
    if (path === '/') return cur === 'index.html' || cur === '';
    const file = ROUTES[path];
    if (path === '/products') return cur === 'products.html';
    return cur === file;
  },

  navLinks() {
    return [
      { to: '/', label: t('navbar.home') },
      { to: '/products', label: t('navbar.products') },
      { to: '/order-tracking', label: t('navbar.order_tracking') },
      { to: '/tips', label: t('navbar.tips') },
      { to: '/contact', label: t('navbar.contact') }
    ];
  },

  /* ----- Header ----- */
  headerHTML() {
    const user = Auth.getUser();
    const totalItemsInCart = Cart.totalQuantity();
    const isActive = p => this.isActive(p);

    const subLink = (to, label) => `
      <a href="${url(to)}" class="d-block px-3 py-2 hb-text-sm hb-text-gray-700 hb-hover-bg-rose-50 hb-hover-text-rose-600 hb-transition-colors">
        ${label}
      </a>`;

    return `
<header id="site-header" class="position-sticky top-0 hb-z-50 hb-transition-all hb-duration-300 ${this.isScrolled ? cx('hb-bg-white-90 hb-backdrop-blur-md hb-shadow-md hb-shadow-rose-50') : cx('hb-bg-white hb-shadow-sm hb-shadow-gray-100')}">
  <div class="hb-border-b hb-border-pink-100">
    <div class="hb-container mx-auto hb-px-4 hb-sm-px-6 hb-lg-px-8">
      <div class="d-flex align-items-center justify-content-between hb-py-3 hb-gap-4 hb-md-gap-6">

        <button id="nav-hamburger" class="hb-lg-hidden hb-text-rose-400 hb-hover-text-rose-600 hb-transition-colors p-1" aria-label="Menu">
          ${this.isMobileMenuOpen ? icon('X', 24) : icon('Menu', 24)}
        </button>

        <a href="${url('/')}" class="flex-shrink-0">
          <img src="${LOGO}" alt="logo" class="hb-w-28 hb-md-w-36 h-auto object-fit-contain">
        </a>

        <form id="nav-search-desktop" class="hb-hidden hb-md-flex hb-flex-1 hb-max-w-lg position-relative">
          <input type="text" name="q" placeholder="${escapeHtml(t('navbar.search_placeholder'))}" class="w-100 hb-border hb-border-gray-300 hb-bg-white hb-rounded-md py-2 ps-3 pe-5 hb-text-sm hb-text-gray-800 hb-placeholder-gray-400 hb-focus-outline-none hb-focus-border-rose-500 hb-transition-all">
          <button type="submit" class="position-absolute hb-right-1 hb-top-1-2 hb--translate-y-1-2 hb-bg-rose-500 hb-hover-bg-rose-600 text-white hb-rounded-md hb-w-8 hb-h-8 d-flex align-items-center justify-content-center hb-transition-colors hb-shadow-sm">
            ${icon('Search', 16)}
          </button>
        </form>

        <div class="d-flex align-items-center hb-gap-3 hb-md-gap-4">
          ${user ? `
          <div class="position-relative hb-group hb-hidden hb-lg-block hb-z-50">
            <a href="${url('/profile')}" class="d-flex align-items-center gap-2 hb-text-sm fw-semibold hb-text-gray-700 hb-hover-text-rose-600 hb-transition-colors">
              <div class="hb-w-8 hb-h-8 hb-rounded-md hb-bg-rose-50 hb-border hb-border-rose-200 d-flex align-items-center justify-content-center hb-text-rose-500">
                ${icon('User', 16)}
              </div>
              <span class="text-truncate hb-max-w-100px hb-hidden hb-xl-block">${escapeHtml(user.name)}</span>
            </a>
            <div class="position-absolute hb-hidden hb-group-hover-block top-100 end-0 pt-2 hb-w-48 hb-z-50">
              <div class="hb-bg-white hb-border hb-border-gray-200 hb-rounded-lg hb-shadow-md overflow-hidden">
                <div class="hb-px-4 hb-py-3 hb-bg-rose-50-50 hb-border-b hb-border-gray-100">
                  <p class="hb-text-xs hb-text-gray-500">Xin chào,</p>
                  <p class="hb-text-sm fw-bold hb-text-gray-900 text-truncate">${escapeHtml(user.name)}</p>
                </div>
                <ul class="hb-p-1_5 hb-space-y-0_5 hb-text-sm">
                  <li><a href="${url('/profile')}" class="d-block hb-px-3 hb-py-2 hb-text-gray-700 hb-hover-bg-rose-50 hb-hover-text-rose-600 hb-rounded-md hb-transition-colors">${t('navbar.my_account')}</a></li>
                  <li><a href="${url('/order-tracking')}" class="d-block hb-px-3 hb-py-2 hb-text-gray-700 hb-hover-bg-rose-50 hb-hover-text-rose-600 hb-rounded-md hb-transition-colors">${t('navbar.my_orders')}</a></li>
                  ${user.role === 'ADMIN' ? `
                  <li><a href="${url('/admin')}" class="d-block hb-px-3 hb-py-2 text-danger fw-bold hb-hover-bg-rose-50 hb-rounded-md hb-transition-colors">Trang Quản Trị (Admin)</a></li>
                  ` : ''}
                  <li class="hb-border-t hb-border-gray-100 pt-1">
                    <button data-action="logout" class="w-100 text-start hb-px-3 hb-py-2 hb-text-red-500 hb-hover-bg-red-50 hb-rounded-md hb-transition-colors d-flex align-items-center gap-2">
                      ${icon('LogOut', 14)} ${t('navbar.logout')}
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>` : `
          <div class="hb-hidden hb-lg-flex align-items-center hb-gap-3 hb-text-sm fw-semibold">
            <a href="${url('/login')}" class="hb-text-gray-700 hb-hover-text-rose-600 hb-transition-colors px-1">${t('navbar.login')}</a>
            <span class="hb-text-gray-300">|</span>
            <a href="${url('/register')}" class="hb-bg-rose-500 hb-hover-bg-rose-600 text-white px-3 py-2 hb-rounded-md hb-text-xs hb-font-semibold hb-tracking-wide hb-transition-colors hb-shadow-sm">${t('navbar.register')}</a>
          </div>`}

          <button class="hb-text-rose-300 hb-hover-text-rose-500 hb-transition-colors p-1" aria-label="Wishlist">
            ${icon('Heart', 22)}
          </button>

          <button data-action="open-cart" class="position-relative hb-text-rose-400 hb-hover-text-rose-600 hb-transition-colors p-1" aria-label="Shopping Bag">
            ${icon('ShoppingBag', 22)}
            ${totalItemsInCart > 0 ? `
            <span class="position-absolute hb--top-1 hb--right-1 hb-bg-rose-400 text-white hb-text-10px hb-font-bold rounded-pill hb-h-4 hb-w-4 d-flex align-items-center justify-content-center hb-shadow-sm">
              ${totalItemsInCart}
            </span>` : ''}
          </button>
        </div>
      </div>

      <div class="hb-md-hidden hb-pb-3">
        <form id="nav-search-mobile" class="position-relative w-100">
          <input type="text" name="q" placeholder="Tìm kiếm sản phẩm..." class="w-100 hb-border hb-border-gray-200 hb-bg-white hb-rounded-md hb-py-2 hb-pl-4 hb-pr-10 hb-text-sm hb-text-gray-700 hb-placeholder-gray-300 hb-focus-outline-none hb-focus-border-pink-400">
          <button type="submit" class="position-absolute hb-right-1 hb-top-1-2 hb--translate-y-1-2 hb-bg-pink-500 text-white hb-rounded-md hb-w-7 hb-h-7 d-flex align-items-center justify-content-center">
            ${icon('Search', 14)}
          </button>
        </form>
      </div>
    </div>
  </div>

  <nav class="hb-hidden hb-lg-block hb-bg-white hb-border-b hb-border-gray-100">
    <div class="hb-container mx-auto hb-px-8">
      <ul class="d-flex align-items-center justify-content-center hb-gap-8 hb-text-sm fw-semibold hb-text-gray-700">
        <li>
          <a href="${url('/')}" class="d-block hb-py-3_5 hb-border-b-2 hb-transition-colors ${isActive('/') ? 'hb-border-rose-500 hb-text-rose-500' : 'hb-border-transparent hb-text-gray-700 hb-hover-text-rose-500'}">
            ${t('navbar.home')}
          </a>
        </li>
        <li>
          <a href="${url('/sale')}" class="d-block hb-py-3_5 hb-border-b-2 hb-transition-colors hb-text-rose-500 hb-font-bold ${isActive('/sale') ? 'hb-border-rose-500' : 'hb-border-transparent hb-hover-text-rose-600'}">
            ${t('navbar.sale')}
          </a>
        </li>
        <li class="position-relative hb-group hb-py-3_5">
          <a href="${url('/products')}" class="d-flex align-items-center gap-1 hb-border-b-2 hb-transition-colors ${isActive('/products') ? 'hb-border-rose-500 hb-text-rose-500 hb-font-bold' : 'hb-border-transparent hb-text-gray-700 hb-hover-text-rose-500'}">
            <span>${t('navbar.products')}</span>
            ${icon('ChevronDown', 14, 'hb-group-hover-rotate-180 hb-transition-transform hb-duration-150')}
          </a>

          <div class="position-absolute top-100 start-0 hb-w-60 hb-bg-white hb-border hb-border-gray-200 hb-rounded-md hb-shadow-lg hb-py-1_5 hb-opacity-0 hb-invisible hb-group-hover-opacity-100 hb-group-hover-visible hb-transition-all hb-duration-150 hb-z-50">
            <div class="position-absolute hb--top-3 hb-left-0 hb-right-0 hb-h-3 bg-transparent"></div>

            <div class="position-relative hb-group-sub">
              <a href="${url('/products?cat=Chăm sóc da')}" class="d-flex align-items-center justify-content-between hb-px-4 hb-py-2_5 hb-text-sm hb-text-gray-700 hb-hover-bg-rose-50 hb-hover-text-rose-600 hb-transition-colors">
                <span>Chăm sóc da</span>
                ${icon('ChevronRight', 14, 'hb-text-gray-400 hb-group-hover-sub-text-rose-500')}
              </a>
              <div class="position-absolute top-0 start-100 hb-w-56 hb-bg-white hb-border hb-border-gray-200 hb-rounded-md hb-shadow-lg hb-py-1_5 hb-ml-0_5 hb-opacity-0 hb-invisible hb-group-hover-sub-opacity-100 hb-group-hover-sub-visible hb-transition-all hb-duration-150">
                ${subLink('/products?cat=Chăm sóc da', 'Chăm sóc da mặt')}
                ${subLink('/products?cat=Chăm sóc da & Cơ thể', 'Chăm sóc da &amp; Cơ thể')}
                ${subLink('/products?cat=Chăm sóc mắt', 'Chăm sóc mắt')}
                ${subLink('/products?cat=Chăm sóc môi', 'Chăm sóc môi')}
              </div>
            </div>

            <div class="position-relative hb-group-sub">
              <a href="${url('/products?cat=Chăm sóc tóc')}" class="d-flex align-items-center justify-content-between hb-px-4 hb-py-2_5 hb-text-sm hb-text-gray-700 hb-hover-bg-rose-50 hb-hover-text-rose-600 hb-transition-colors">
                <span>Tóc &amp; Cơ thể</span>
                ${icon('ChevronRight', 14, 'hb-text-gray-400 hb-group-hover-sub-text-rose-500')}
              </a>
              <div class="position-absolute top-0 start-100 hb-w-56 hb-bg-white hb-border hb-border-gray-200 hb-rounded-md hb-shadow-lg hb-py-1_5 hb-ml-0_5 hb-opacity-0 hb-invisible hb-group-hover-sub-opacity-100 hb-group-hover-sub-visible hb-transition-all hb-duration-150">
                ${subLink('/products?cat=Chăm sóc tóc', 'Chăm sóc tóc')}
                ${subLink('/products?cat=Chăm sóc cơ thể', 'Chăm sóc cơ thể')}
                ${subLink('/products?cat=Chăm sóc cá nhân & Trẻ em', 'Cá nhân &amp; Trẻ em')}
              </div>
            </div>

            <div class="position-relative hb-group-sub">
              <a href="${url('/products?cat=Trang điểm')}" class="d-flex align-items-center justify-content-between hb-px-4 hb-py-2_5 hb-text-sm hb-text-gray-700 hb-hover-bg-rose-50 hb-hover-text-rose-600 hb-transition-colors">
                <span>Trang điểm &amp; Mùi hương</span>
                ${icon('ChevronRight', 14, 'hb-text-gray-400 hb-group-hover-sub-text-rose-500')}
              </a>
              <div class="position-absolute top-0 start-100 hb-w-56 hb-bg-white hb-border hb-border-gray-200 hb-rounded-md hb-shadow-lg hb-py-1_5 hb-ml-0_5 hb-opacity-0 hb-invisible hb-group-hover-sub-opacity-100 hb-group-hover-sub-visible hb-transition-all hb-duration-150">
                ${subLink('/products?cat=Trang điểm', 'Trang điểm')}
                ${subLink('/products?cat=Nước hoa', 'Nước hoa')}
              </div>
            </div>

            <div class="hb-border-t hb-border-gray-100 hb-my-1"></div>

            <a href="${url('/products')}" class="d-block px-3 py-2 hb-text-sm fw-semibold hb-text-rose-500 hb-hover-bg-rose-50 hb-transition-colors">
              Tất cả sản phẩm
            </a>
          </div>
        </li>
        <li>
          <a href="${url('/order-tracking')}" class="d-block hb-py-3_5 hb-border-b-2 hb-transition-colors ${isActive('/order-tracking') ? 'hb-border-rose-500 hb-text-rose-500 hb-font-semibold' : 'hb-border-transparent hb-text-gray-700 hb-hover-text-rose-500'}">
            ${t('navbar.order_tracking')}
          </a>
        </li>
        <li>
          <a href="${url('/tips')}" class="d-block hb-py-3_5 hb-border-b-2 hb-transition-colors ${isActive('/tips') ? 'hb-border-rose-500 hb-text-rose-500 hb-font-semibold' : 'hb-border-transparent hb-text-gray-700 hb-hover-text-rose-500'}">
            ${t('navbar.tips')}
          </a>
        </li>
        <li>
          <a href="${url('/contact')}" class="d-block hb-py-3_5 hb-border-b-2 hb-transition-colors ${isActive('/contact') ? 'hb-border-rose-500 hb-text-rose-500 hb-font-semibold' : 'hb-border-transparent hb-text-gray-700 hb-hover-text-rose-500'}">
            ${t('navbar.contact')}
          </a>
        </li>
      </ul>
    </div>
  </nav>
</header>`;
  },

  /* ----- Menu mobile (gắn vào cuối <body>) ----- */
  mobileHTML() {
    const user = Auth.getUser();
    const catLink = (to, label) => `
      <a href="${url(to)}" data-close-menu class="d-block py-1 hb-text-gray-600 hb-hover-text-rose-600">
        ${label}
      </a>`;

    const links = this.navLinks().map(link => {
      if (link.to === '/products') {
        return `
        <div class="hb-rounded-md overflow-hidden">
          <div class="d-flex align-items-center justify-content-between">
            <a href="${url('/products')}" data-close-menu class="hb-flex-1 hb-py-2_5 hb-px-3_5 hb-rounded-md hb-text-sm fw-semibold hb-transition-colors ${this.isActive('/products') ? 'hb-bg-rose-50 hb-text-rose-600 fw-bold' : 'hb-text-gray-700 hb-hover-bg-rose-50 hb-hover-text-rose-600'}">
              ${link.label}
            </a>
            <button type="button" data-toggle-dropdown="products" class="hb-p-2_5 hb-text-gray-500 hb-hover-text-rose-600 hb-cursor-pointer" aria-label="Mở danh mục sản phẩm">
              ${icon('ChevronDown', 16, 'hb-transition-transform hb-duration-300')}
            </button>
          </div>

          <div data-dropdown="products" class="overflow-hidden hb-transition-all hb-duration-300 hb-max-h-0">
            <div class="hb-pl-4 hb-pr-2 hb-py-2_5 hb-space-y-3 hb-bg-gray-50 hb-rounded-lg hb-text-xs hb-mt-1 hb-border hb-border-gray-100">
              <div>
                <span class="hb-font-bold hb-text-gray-800 hb-text-11px text-uppercase hb-tracking-wider d-block hb-mb-1">
                  Chăm sóc da
                </span>
                <div class="hb-space-y-1 hb-pl-2_5 hb-border-l hb-border-gray-200">
                  ${catLink('/products?cat=Chăm sóc da', 'Chăm sóc da mặt')}
                  ${catLink('/products?cat=Chăm sóc da & Cơ thể', 'Chăm sóc da &amp; Cơ thể')}
                  ${catLink('/products?cat=Chăm sóc mắt', 'Chăm sóc mắt')}
                  ${catLink('/products?cat=Chăm sóc môi', 'Chăm sóc môi')}
                </div>
              </div>

              <div>
                <span class="hb-font-bold hb-text-gray-800 hb-text-11px text-uppercase hb-tracking-wider d-block hb-mb-1">
                  Tóc &amp; Cơ thể
                </span>
                <div class="hb-space-y-1 hb-pl-2_5 hb-border-l hb-border-gray-200">
                  ${catLink('/products?cat=Chăm sóc tóc', 'Chăm sóc tóc')}
                  ${catLink('/products?cat=Chăm sóc cơ thể', 'Chăm sóc cơ thể')}
                  ${catLink('/products?cat=Chăm sóc cá nhân & Trẻ em', 'Cá nhân &amp; Trẻ em')}
                </div>
              </div>

              <div>
                <span class="hb-font-bold hb-text-gray-800 hb-text-11px text-uppercase hb-tracking-wider d-block hb-mb-1">
                  Trang điểm &amp; Mùi hương
                </span>
                <div class="hb-space-y-1 hb-pl-2_5 hb-border-l hb-border-gray-200">
                  ${catLink('/products?cat=Trang điểm', 'Trang điểm')}
                  ${catLink('/products?cat=Nước hoa', 'Nước hoa')}
                </div>
              </div>

              <div class="pt-2 hb-border-t hb-border-gray-200">
                <a href="${url('/products')}" data-close-menu class="d-block fw-semibold hb-text-rose-600 hb-hover-underline">
                  Xem tất cả sản phẩm →
                </a>
              </div>
            </div>
          </div>
        </div>`;
      }
      return `
        <a href="${url(link.to)}" data-close-menu class="d-flex align-items-center hb-py-2_5 hb-px-3_5 hb-rounded-md hb-text-sm fw-semibold hb-transition-colors ${this.isActive(link.to) ? 'hb-bg-rose-50 hb-text-rose-600 fw-bold' : 'hb-text-gray-700 hb-hover-bg-rose-50 hb-hover-text-rose-600'}">
          ${link.label}
        </a>`;
    }).join('');

    return `
<div id="mobile-menu" class="hb-lg-hidden">
  <div id="mobile-backdrop" class="position-fixed hb-inset-0 hb-bg-black-50 hb-backdrop-blur-xs hb-z-9998 hb-transition-opacity hb-duration-300 hb-opacity-0 hb-pointer-events-none" aria-hidden="true"></div>

  <div id="mobile-drawer" class="position-fixed hb-inset-y-0 hb-left-0 hb-w-80 hb-max-w-85vw hb-bg-white hb-z-9999 overflow-y-auto hb-shadow-2xl hb-transition-transform hb-duration-300 hb-ease-in-out hb--translate-x-full">
    <div class="d-flex align-items-center justify-content-between hb-px-5 hb-py-4 hb-bg-gradient-to-r hb-from-rose-500 hb-to-rose-600 text-white">
      <a href="${url('/')}" data-close-menu class="d-block">
        <img src="${LOGO}" alt="logo" class="hb-w-28 h-auto object-fit-contain hb-brightness-0 hb-invert">
      </a>
      <button data-close-menu class="p-1 rounded-pill text-white hb-hover-bg-white-20 hb-transition-colors hb-cursor-pointer" aria-label="Đóng menu">
        ${icon('X', 22)}
      </button>
    </div>

    <div class="hb-p-4 hb-space-y-1 hb-pb-24">
      ${links}

      <a href="${url('/sale')}" data-close-menu class="d-flex align-items-center hb-py-2_5 hb-px-3_5 hb-rounded-md hb-text-sm fw-bold hb-text-rose-600 hb-bg-rose-50 hb-hover-bg-rose-100 hb-transition-colors">
        ${t('navbar.sale')}
      </a>

      <div class="hb-border-t hb-border-gray-100 pt-3 hb-mt-3">
        ${user ? `
        <div class="d-flex align-items-center hb-gap-3 hb-py-2_5 hb-px-3_5 hb-bg-rose-50-70 hb-border hb-border-rose-100 hb-rounded-md hb-mb-2">
          <div class="hb-w-8 hb-h-8 hb-rounded-md hb-bg-rose-100 d-flex align-items-center justify-content-center hb-text-rose-600">
            ${icon('User', 16)}
          </div>
          <div>
            <p class="hb-text-xs hb-text-gray-500">Xin chào,</p>
            <p class="fw-bold hb-text-gray-800 hb-text-sm">${escapeHtml(user.name)}</p>
          </div>
        </div>
        <a href="${url('/profile')}" data-close-menu class="d-flex align-items-center hb-py-2_5 hb-px-3_5 hb-rounded-md hb-text-gray-700 hb-hover-bg-rose-50 hb-hover-text-rose-600 hb-transition-colors hb-text-sm">
          ${t('navbar.my_account')}
        </a>
        <button data-action="logout" data-close-menu class="w-100 text-start d-flex align-items-center hb-gap-2_5 hb-py-2_5 hb-px-3_5 hb-text-red-500 hb-hover-bg-red-50 hb-rounded-md hb-transition-colors hb-text-sm hb-cursor-pointer">
          ${icon('LogOut', 16)} ${t('navbar.logout')}
        </button>` : `
        <div class="d-flex flex-column gap-2 px-1">
          <a href="${url('/login')}" data-close-menu class="text-center hb-py-2_5 hb-rounded-md hb-border hb-border-rose-300 hb-text-rose-600 hb-font-semibold hb-hover-bg-rose-50 hb-transition-colors hb-text-sm">
            ${t('navbar.login')}
          </a>
          <a href="${url('/register')}" data-close-menu class="text-center hb-py-2_5 hb-rounded-md hb-bg-rose-500 text-white hb-font-semibold hb-hover-bg-rose-600 hb-transition-colors hb-text-sm hb-shadow-xs">
            ${t('navbar.register')}
          </a>
        </div>`}
      </div>
    </div>
  </div>
</div>`;
  },

  render() {
    const placeholder = document.getElementById('site-header');
    if (!placeholder) return;
    this.el = replaceWithHTML(placeholder, this.headerHTML());
    this.bindHeader();
  },

  renderMobile() {
    const html = this.mobileHTML();
    if (this.mobileEl) {
      this.mobileEl = replaceWithHTML(this.mobileEl, html);
    } else {
      this.mobileEl = createFromHTML(html);
      document.body.appendChild(this.mobileEl);
    }
    this.bindMobile();
    this.applyMobileState();
  },

  bindHeader() {
    const self = this;
    this.el.querySelector('#nav-hamburger').addEventListener('click', function () {
      self.setMobileOpen(!self.isMobileMenuOpen);
      if (!self.isMobileMenuOpen) self.openDropdown = null;
    });
    this.el.querySelectorAll('form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const q = form.q.value.trim();
        if (q) navigate('/products?search=' + encodeURIComponent(q));
      });
    });
    this.el.querySelectorAll('[data-action="open-cart"]').forEach(b => b.addEventListener('click', () => Cart.open()));
    this.el.querySelectorAll('[data-action="logout"]').forEach(b => b.addEventListener('click', () => self.logout()));
  },

  bindMobile() {
    const self = this;
    const m = this.mobileEl;
    m.querySelector('#mobile-backdrop').addEventListener('click', () => self.setMobileOpen(false));
    m.querySelectorAll('[data-toggle-dropdown]').forEach(function (b) {
      b.addEventListener('click', function () {
        const key = b.getAttribute('data-toggle-dropdown');
        self.openDropdown = self.openDropdown === key ? null : key;
        self.applyMobileState();
      });
    });
    m.querySelectorAll('[data-action="logout"]').forEach(b => b.addEventListener('click', () => self.logout()));
    m.querySelectorAll('[data-close-menu]').forEach(b => b.addEventListener('click', () => self.setMobileOpen(false)));
  },

  setMobileOpen(open) {
    this.isMobileMenuOpen = open;
    // đổi icon hamburger
    const btn = this.el.querySelector('#nav-hamburger');
    setHTML(btn, open ? icon('X', 24) : icon('Menu', 24));
    lockScroll(open);
    this.applyMobileState();
  },

  applyMobileState() {
    const m = this.mobileEl;
    if (!m) return;
    const open = this.isMobileMenuOpen;
    const backdrop = m.querySelector('#mobile-backdrop');
    const drawer = m.querySelector('#mobile-drawer');
    backdrop.classList.toggle('hb-opacity-100', open);
    backdrop.classList.toggle('hb-pointer-events-auto', open);
    backdrop.classList.toggle('hb-opacity-0', !open);
    backdrop.classList.toggle('hb-pointer-events-none', !open);
    drawer.classList.toggle('hb-translate-x-0', open);
    drawer.classList.toggle('hb--translate-x-full', !open);

    // Accordion danh mục
    const prodBtn = m.querySelector('[data-toggle-dropdown="products"] svg');
    const prod = m.querySelector('[data-dropdown="products"]');
    if (prod) {
      const isOpen = this.openDropdown === 'products';
      prod.classList.toggle('hb-max-h-800px', isOpen);
      prod.classList.toggle('hb-mb-2', isOpen);
      prod.classList.toggle('hb-max-h-0', !isOpen);
      prodBtn.classList.toggle('hb-rotate-180', isOpen);
      prodBtn.classList.toggle('hb-text-rose-600', isOpen);
    }
  },

  applyScrollState() {
    if (!this.el) return;
    const s = this.isScrolled;
    toggleClasses(this.el, cx('hb-bg-white-90 hb-backdrop-blur-md hb-shadow-md hb-shadow-rose-50'), s);
    toggleClasses(this.el, cx('hb-bg-white hb-shadow-sm hb-shadow-gray-100'), !s);
  },

  logout() {
    localStorage.removeItem('currentUser');
    alert(t('navbar.logout_success', 'Đăng xuất thành công!'));
    navigate('/');
  },

  init() {
    this.render();
    this.renderMobile();
    const self = this;
    window.addEventListener('scroll', function () {
      const s = window.scrollY > 10;
      if (s !== self.isScrolled) { self.isScrolled = s; self.applyScrollState(); }
    });
    Cart.subscribe(() => { self.render(); });
    I18n.subscribe(() => {
      self.render();
      self.setMobileOpen(false);
      self.renderMobile();
    });
  }
};

/* ======================================================================
   CART PANEL (giỏ hàng trượt bên phải)
   ====================================================================== */
const CartPanel = {
  root: null,

  html() {
    const cart = Cart.items;
    const subtotal = Cart.subtotal();
    const empty = cart.length === 0;
    return `
<div class="position-fixed top-0 end-0 hb-z-100 h-100" aria-modal="true">
  <div class="d-flex flex-column w-100 hb-max-w-md hb-bg-white text-black hb-shadow-2xl h-100 hb-border-l hb-border-gray-200">
    <div class="d-flex align-items-center justify-content-between p-3 hb-border-b hb-border-gray-200">
      <h2 class="hb-text-lg hb-font-bold text-uppercase hb-tracking-wider">Giỏ Hàng</h2>
      <button data-action="close-cart" class="hb-text-gray-500 hb-hover-text-black p-1">
        ${icon('X', 24)}
      </button>
    </div>

    <div class="flex-grow-1 overflow-y-auto">
      ${empty ? `
      <div class="d-flex align-items-center justify-content-center h-100">
        <p class="hb-text-gray-500">Giỏ hàng trống</p>
      </div>` : `
      <div class="p-3 hb-space-y-4">
        ${cart.map(item => `
        <div class="d-flex gap-3">
          <div class="hb-w-24 hb-h-32 hb-bg-gray-100 hb-rounded overflow-hidden flex-shrink-0">
            <img src="${getImageUrl(item.image)}" alt="${escapeHtml(item.name)}" class="w-100 h-100 object-fit-cover" onerror="imgFallback(this)">
          </div>
          <div class="flex-grow-1 d-flex flex-column">
            <h3 class="hb-font-bold hb-text-sm hb-leading-tight">${escapeHtml(item.name)}</h3>
            ${item.size ? `<p class="hb-text-xs hb-text-gray-500">Size: ${escapeHtml(item.size)}</p>` : ''}
            <p class="hb-text-sm fw-semibold hb-text-orange-600 hb-mt-1">${formatVND(item.price)}₫</p>
            <div class="d-flex align-items-center justify-content-between hb-mt-auto">
              <div class="d-flex align-items-center hb-border hb-border-gray-300 hb-rounded">
                <button data-qty="-1" data-id="${item.cartItemId}" class="px-2 py-1 hb-text-lg hb-leading-none">-</button>
                <span class="hb-px-3 hb-py-1 hb-text-sm">${item.quantity}</span>
                <button data-qty="1" data-id="${item.cartItemId}" class="px-2 py-1 hb-text-lg hb-leading-none">+</button>
              </div>
              <button data-remove="${item.cartItemId}" class="hb-text-gray-400 hb-hover-text-red-600 p-1">
                ${icon('Trash2', 18)}
              </button>
            </div>
          </div>
        </div>`).join('')}
      </div>`}
    </div>

    <div class="hb-border-t hb-border-gray-200 p-3">
      <div class="d-flex justify-content-between align-items-center hb-mb-3">
        <span class="fw-bold">Tổng cộng:</span>
        <span class="fw-bold hb-text-xl hb-text-orange-600">${formatVND(subtotal)}₫</span>
      </div>
      <a href="${url('/checkout')}" data-action="close-cart" class="w-100 d-block text-center hb-py-3 hb-font-bold hb-tracking-wider hb-transition-colors ${empty ? 'hb-bg-gray-300 hb-text-gray-500 hb-cursor-not-allowed' : 'hb-bg-black hb-text-white hb-hover-bg-gray-800'}" aria-disabled="${empty}" ${empty ? 'tabindex="-1"' : ''} style="pointer-events: ${empty ? 'none' : 'auto'};">
        Thanh Toán
      </a>
      <button data-action="clear-cart" class="w-100 hb-mt-2 hb-py-3 hb-font-bold hb-tracking-wider hb-border hb-border-red-500 hb-text-red-500 hb-hover-bg-red-500 hb-hover-text-white hb-transition-colors hb-disabled-opacity-50 hb-disabled-cursor-not-allowed" ${empty ? 'disabled' : ''}>
        Xóa Giỏ Hàng
      </button>
    </div>
  </div>
</div>`;
  },

  render() {
    if (!this.root) return;
    if (!Cart.isOpen) { this.root.innerHTML = ''; return; }
    setHTML(this.root, this.html());
    const r = this.root;
    r.querySelectorAll('[data-action="close-cart"]').forEach(b => b.addEventListener('click', () => Cart.close()));
    r.querySelectorAll('[data-qty]').forEach(function (b) {
      b.addEventListener('click', function () {
        const id = b.getAttribute('data-id');
        const item = Cart.items.find(i => i.cartItemId === id);
        if (item) Cart.updateQuantity(id, item.quantity + Number(b.getAttribute('data-qty')));
      });
    });
    r.querySelectorAll('[data-remove]').forEach(b => b.addEventListener('click', () => Cart.remove(b.getAttribute('data-remove'))));
    const clearBtn = r.querySelector('[data-action="clear-cart"]');
    clearBtn.addEventListener('click', function () {
      if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ giỏ hàng không?')) Cart.clear();
    });
  },

  init() {
    this.root = document.getElementById('cart-panel-root');
    if (!this.root) return;
    // phần tử giữ chỗ không chiếm diện tích (giống React trả về null)
    this.root.style.display = 'contents';
    this.render();
    Cart.subscribe(() => this.render());
  }
};

/* ======================================================================
   FOOTER + MODAL CHÍNH SÁCH
   ====================================================================== */
const POLICIES = {
  warranty: {
    title: 'Chính sách bảo hành',
    html: `
      <p class="fw-bold hb-text-gray-800">1. Thời Gian Bảo Hành:</p>
      <ul class="hb-list-disc hb-list-inside ps-3 hb-space-y-2">
        <li><span class="fw-semibold">365 ngày</span> đối với tất cả sản phẩm quần áo (áo, quần).</li>
        <li><span class="fw-semibold">180 ngày</span> đối với các sản phẩm phụ kiện (balo, túi xách, kính mắt, nón...).</li>
        <li>Thời gian bảo hành được tính từ ngày mua hàng ghi trên hóa đơn.</li>
      </ul>

      <p class="fw-bold hb-text-gray-800 pt-3">2. Điều Kiện Bảo Hành:</p>
      <ul class="hb-list-disc hb-list-inside ps-3 hb-space-y-2">
        <li>Sản phẩm bị lỗi kỹ thuật do nhà sản xuất như: bung chỉ, hỏng khóa kéo, tuột cúc, lỗi hình in (bong tróc, nứt vỡ không do tác động bên ngoài).</li>
        <li>Sản phẩm còn nguyên tem, mác và hóa đơn mua hàng.</li>
        <li>Sản phẩm không bị hư hỏng do các yếu tố bên ngoài (giặt ủi sai cách, va quệt, tác động của hóa chất...).</li>
      </ul>

      <p class="fw-bold hb-text-gray-800 pt-3">3. Các Trường Hợp Không Được Bảo Hành:</p>
      <ul class="hb-list-disc hb-list-inside ps-3 hb-space-y-2">
        <li>Sản phẩm đã quá thời gian bảo hành.</li>
        <li>Sản phẩm bị hư hỏng do người sử dụng: hao mòn tự nhiên, giặt tẩy sai quy cách, bị biến dạng do nhiệt độ cao.</li>
        <li>Sản phẩm đã qua sửa chữa ở nơi khác không phải là cửa hàng của chúng tôi.</li>
      </ul>
      <p class="pt-3 fst-italic">Để được hỗ trợ bảo hành, quý khách vui lòng mang sản phẩm và hóa đơn đến cửa hàng gần nhất hoặc liên hệ hotline <span class="fw-semibold">0359 490 221</span>.</p>`
  },
  return: {
    title: 'Chính sách đổi trả',
    html: `
      <div class="hb-text-gray-700 hb-space-y-6">
        <div>
          <p class="fw-bold hb-text-gray-900 hb-mb-2">1. Thời Gian Đổi Trả:</p>
          <ul class="hb-list-disc hb-list-inside ps-2 hb-space-y-1">
            <li>
              Hỗ trợ đổi trả trong vòng <span class="fw-semibold hb-text-gray-900">07 ngày</span> kể từ ngày nhận hàng.
            </li>
          </ul>
        </div>

        <div>
          <p class="fw-bold hb-text-gray-900 hb-mb-2">2. Điều Kiện Đổi Trả:</p>
          <ul class="hb-list-disc hb-list-inside ps-2 hb-space-y-1">
            <li>Sản phẩm phải còn nguyên vẹn, chưa qua sử dụng, giặt ủi.</li>
            <li>Sản phẩm còn đầy đủ tem, mác, nhãn và bao bì gốc.</li>
            <li>Sản phẩm không bị dơ bẩn, không có mùi lạ, không bị hư hỏng bởi các tác nhân bên ngoài.</li>
            <li>Áp dụng đổi sang sản phẩm khác có giá trị bằng hoặc cao hơn (khách hàng bù phần chênh lệch).</li>
            <li>Mỗi hóa đơn chỉ được hỗ trợ đổi hàng 1 lần duy nhất.</li>
          </ul>
        </div>

        <div>
          <p class="fw-bold hb-text-gray-900 hb-mb-2">3. Các Trường Hợp Không Áp Dụng Đổi Trả:</p>
          <ul class="hb-list-disc hb-list-inside ps-2 hb-space-y-1">
            <li>Sản phẩm trong các chương trình giảm giá, khuyến mãi, thanh lý.</li>
            <li>Sản phẩm đã quá thời gian đổi trả (quá 07 ngày).</li>
            <li>Sản phẩm không đáp ứng đủ các điều kiện đổi trả ở mục 2.</li>
          </ul>
        </div>

        <p class="pt-2 fst-italic hb-text-gray-600">
          Chúng tôi không hỗ trợ trả hàng và hoàn tiền trong mọi trường hợp. Xin cảm ơn quý khách!
        </p>
      </div>`
  },
  shipping: {
    title: 'Chính sách giao hàng',
    html: `
      <p class="fw-bold hb-text-gray-800">1. Phí Vận Chuyển:</p>
      <ul class="hb-list-disc hb-list-inside ps-3 hb-space-y-2">
        <li><span class="fw-semibold">Đồng giá 25.000đ</span> cho tất cả các đơn hàng nội thành TP.HCM.</li>
        <li><span class="fw-semibold">Đồng giá 35.000đ</span> cho các đơn hàng ngoại thành và các tỉnh khác.</li>
        <li><span class="fw-semibold">Miễn phí vận chuyển</span> cho các đơn hàng có giá trị từ 500.000đ trở lên.</li>
      </ul>

      <p class="fw-bold hb-text-gray-800 pt-3">2. Thời Gian Giao Hàng (Dự Kiến):</p>
      <ul class="hb-list-disc hb-list-inside ps-3 hb-space-y-2">
        <li><span class="fw-semibold">Nội thành TP.HCM:</span> 1-2 ngày làm việc.</li>
        <li><span class="fw-semibold">Các tỉnh thành khác:</span> 3-5 ngày làm việc.</li>
        <li>Thời gian giao hàng không bao gồm Chủ Nhật và các ngày lễ, Tết.</li>
      </ul>

      <p class="fw-bold hb-text-gray-800 pt-3">3. Kiểm Tra Hàng:</p>
      <p>Quý khách được quyền kiểm tra sản phẩm trước khi thanh toán (đồng kiểm). Vui lòng quay video quá trình mở hàng để làm bằng chứng nếu có phát sinh khiếu nại về sau.</p>`
  },
  privacy: {
    title: 'Chính sách bảo mật',
    html: `
      <p>Chúng tôi cam kết bảo vệ thông tin cá nhân của khách hàng. Vui lòng đọc kỹ chính sách bảo mật dưới đây để hiểu rõ hơn về những cam kết mà chúng tôi thực hiện.</p>

      <p class="fw-bold hb-text-gray-800 pt-3">1. Mục Đích Thu Thập Thông Tin:</p>
      <p>Chúng tôi thu thập thông tin cá nhân của khách hàng cho các mục đích: xử lý đơn hàng, chăm sóc khách hàng, và nâng cao chất lượng dịch vụ.</p>

      <p class="fw-bold hb-text-gray-800 pt-3">2. Phạm Vi Thu Thập Thông Tin:</p>
      <p>Các thông tin chúng tôi thu thập bao gồm: Họ tên, địa chỉ, số điện thoại, email.</p>

      <p class="fw-bold hb-text-gray-800 pt-3">3. Cam Kết Bảo Mật:</p>
      <ul class="hb-list-disc hb-list-inside ps-3 hb-space-y-2">
        <li>Chúng tôi không bán, chia sẻ hay trao đổi thông tin cá nhân của khách hàng cho bất kỳ bên thứ ba nào khác.</li>
        <li>Thông tin của bạn sẽ được mã hóa và bảo vệ bằng các phương pháp kỹ thuật tiên tiến.</li>
        <li>Trong trường hợp có yêu cầu từ pháp luật, chúng tôi có trách nhiệm hợp tác cung cấp thông tin cá nhân khách hàng.</li>
      </ul>`
  }
};

/** Modal dùng chung (giống components/Modal.tsx) */
const Modal = {
  el: null,
  open(title, bodyHtml) {
    this.close();
    this.el = createFromHTML(`
<div class="position-fixed hb-inset-0 hb-bg-black-70 hb-z-100 d-flex align-items-center justify-content-center p-3">
  <div data-modal-box class="hb-bg-white hb-rounded-lg hb-shadow-xl w-100 hb-max-w-2xl hb-max-h-90vh d-flex flex-column text-black">
    <div class="d-flex justify-content-between align-items-center hb-p-5 hb-border-b hb-border-gray-200">
      <h3 class="hb-text-xl hb-font-bold text-uppercase hb-tracking-wider">${title}</h3>
      <button data-close-modal class="hb-text-gray-400 hb-hover-text-gray-900 hb-transition-colors">
        ${icon('X', 24)}
      </button>
    </div>
    <div class="p-4 overflow-y-auto hb-text-gray-600 hb-leading-relaxed hb-space-y-4">
      ${bodyHtml}
    </div>
  </div>
</div>`);
    const holder = document.getElementById('modal-root') || document.body;
    holder.appendChild(this.el);
    document.body.style.overflow = 'hidden';
    this.el.addEventListener('click', () => this.close());
    this.el.querySelector('[data-modal-box]').addEventListener('click', e => e.stopPropagation());
    this.el.querySelector('[data-close-modal]').addEventListener('click', () => this.close());
  },
  close() {
    if (this.el) {
      this.el.remove();
      this.el = null;
      document.body.style.overflow = 'unset';
    }
  }
};

const Footer = {
  html() {
    const social = (ic) => `<a href="#" class="hb-hover-text-pink-700 hb-transition-colors hb-bg-white p-2 hb-rounded-md hb-border hb-border-gray-200 hb-shadow-sm">${icon(ic, 16)}</a>`;
    return `
<footer id="site-footer" class="hb-bg-pink-50 hb-text-gray-800 hb-border-t hb-border-pink-200">
  <div class="hb-container mx-auto hb-px-6 hb-py-10 hb-lg-py-14">

    <div class="d-grid hb-grid-cols-1 hb-md-grid-cols-2 hb-lg-grid-cols-12 hb-gap-8">

      <div class="hb-lg-col-span-2 d-flex hb-justify-center hb-lg-justify-start align-items-start">
        <a href="${url('/')}">
          <img src="${LOGO}" alt="Hoàng Bảo Cosmetics" class="hb-w-32 h-auto object-fit-contain">
        </a>
      </div>

      <div class="hb-lg-col-span-3">
        <h5 class="hb-font-bold hb-text-gray-900 text-uppercase hb-tracking-wider hb-mb-4">${t('footer.branches')}</h5>
        <div class="hb-space-y-4 hb-text-sm hb-text-gray-600 hb-mb-6">
          <p class="d-flex align-items-start gap-2">
            ${icon('BsGeoAlt', null, 'hb-text-pink-500 hb-mt-1 flex-shrink-0')}
            <span>${t('footer.branch_tan_phu')}</span>
          </p>
        </div>
        <div class="d-flex align-items-center hb-gap-3 hb-text-pink-500">
          ${social('BsFacebook')}${social('BsInstagram')}${social('BsTiktok')}${social('BsYoutube')}
        </div>
      </div>

      <div class="hb-lg-col-span-2">
        <h5 class="hb-font-bold hb-text-gray-900 text-uppercase hb-tracking-wider hb-mb-4">${t('footer.customer_service')}</h5>
        <ul class="hb-space-y-3 hb-text-sm hb-text-gray-600">
          <li><button data-policy="return" class="hb-hover-text-pink-600 hb-transition-colors text-start">${t('footer.policy_return')}</button></li>
          <li><button data-policy="warranty" class="hb-hover-text-pink-600 hb-transition-colors text-start">${t('footer.policy_warranty')}</button></li>
          <li><button data-policy="privacy" class="hb-hover-text-pink-600 hb-transition-colors text-start">${t('footer.policy_privacy')}</button></li>
          <li><button data-policy="shipping" class="hb-hover-text-pink-600 hb-transition-colors text-start">${t('footer.policy_shipping')}</button></li>
          <li><a href="${url('/products')}" class="hb-hover-text-pink-600 hb-transition-colors text-start">${t('footer.shopping_guide')}</a></li>
        </ul>
      </div>

      <div class="hb-lg-col-span-3">
        <div class="hb-mb-6">
          <h5 class="hb-font-bold hb-text-gray-900 text-uppercase hb-tracking-wider hb-mb-3">${t('footer.opening_hours')}</h5>
          <p class="hb-text-sm hb-text-gray-600 hb-leading-relaxed">
            ${t('footer.hours_detail')}
          </p>
        </div>
        <div>
          <h5 class="hb-font-bold hb-text-gray-900 text-uppercase hb-tracking-wider hb-mb-3">${t('footer.feedback')}</h5>
          <p class="d-flex align-items-center gap-2 hb-text-sm hb-text-gray-600 hb-mb-2">
            ${icon('BsTelephone', null, 'hb-text-pink-500')}
            <strong>0359 490 221</strong>
          </p>
          <p class="d-flex align-items-center gap-2 hb-text-sm hb-text-gray-600 hb-mb-4">
            ${icon('BsEnvelope', null, 'hb-text-pink-500')}
            hbao4142@gmail.com
          </p>
          <a href="${url('/contact')}" class="hb-text-pink-600 hb-hover-text-pink-700 hb-text-sm fw-semibold d-flex align-items-center gap-1">
            ${icon('BsGeoAlt')} ${t('footer.store_system')}
          </a>
        </div>
      </div>

      <div class="hb-lg-col-span-2">
        <h5 class="hb-font-bold hb-text-gray-900 text-uppercase hb-tracking-wider hb-mb-4">${t('footer.about_us')}</h5>
        <ul class="hb-space-y-3 hb-text-sm hb-text-gray-600">
          <li><a href="${url('/about')}" class="hb-hover-text-pink-600 hb-transition-colors">${t('footer.about_intro')}</a></li>
          <li><a href="${url('/tips')}" class="hb-hover-text-pink-600 hb-transition-colors">${t('footer.about_tips')}</a></li>
          <li><a href="${url('/contact')}" class="hb-hover-text-pink-600 hb-transition-colors">${t('footer.about_contact')}</a></li>
          <li><a href="#" class="hb-hover-text-pink-600 hb-transition-colors">${t('footer.about_career')}</a></li>
        </ul>
      </div>

    </div>

    <div class="hb-mt-12 hb-pt-8 hb-border-t hb-border-pink-200 d-flex hb-flex-col hb-md-flex-row hb-items-start hb-md-items-center justify-content-between gap-4">
      <div class="hb-text-sm hb-text-gray-600 hb-max-w-2xl">
        <p class="fw-bold hb-text-gray-900 hb-mb-1">${t('footer.brand_desc')}</p>
        <p class="hb-mb-1">${t('footer.company_info')}</p>
        <p>© ${new Date().getFullYear()} Hoàng Bảo Cosmetics. All rights reserved.</p>
      </div>

      <div class="d-flex flex-column align-items-start gap-3">
        <div>
          <span class="hb-text-pink-600 hb-hover-text-pink-700 hb-text-sm fw-semibold d-flex align-items-center gap-1">${t('footer.payment_method')}</span>
        </div>
        <div class="d-flex flex-wrap align-items-center hb-gap-3">
          <div class="hb-bg-white hb-border hb-border-gray-200 hb-px-2_5 hb-py-1 hb-rounded-md hb-shadow-sm d-flex align-items-center justify-content-center hb-h-8 hb-hover-border-a50064 hb-transition-colors hb-cursor-default" title="Thanh toán qua Ví MoMo">
            <img src="https://cdn.haitrieu.com/wp-content/uploads/2022/10/Logo-MoMo-Square.png" alt="Ví MoMo" class="hb-h-5 w-auto object-fit-contain">
          </div>
          <div class="hb-bg-white hb-border hb-border-gray-200 hb-px-2_5 hb-py-1 hb-rounded-md hb-shadow-sm d-flex align-items-center justify-content-center hb-h-8 hb-hover-border-green-600 hb-transition-colors hb-cursor-default" title="Chuyển khoản Vietcombank">
            <img src="https://cdn.haitrieu.com/wp-content/uploads/2022/02/Logo-Vietcombank.png" alt="Vietcombank" class="hb-h-4 w-auto object-fit-contain">
          </div>
          <div class="hb-bg-white hb-border hb-border-gray-200 hb-px-2_5 hb-py-1 hb-rounded-md hb-shadow-sm d-flex align-items-center justify-content-center hb-h-8 hb-hover-border-blue-600 hb-transition-colors hb-cursor-default" title="Chuyển khoản MB Bank">
            <img src="https://cdn.haitrieu.com/wp-content/uploads/2022/02/Logo-MB-Bank-MBB.png" alt="MB Bank" class="hb-h-5 w-auto object-fit-contain">
          </div>
          <div class="hb-bg-white hb-border hb-border-gray-200 hb-px-3 hb-py-1 hb-rounded-md hb-shadow-sm d-flex align-items-center justify-content-center hb-h-8 hb-gap-1_5 hb-hover-border-gray-400 hb-transition-colors hb-cursor-default" title="Thanh toán khi nhận hàng">
            ${icon('BsTruck', null, 'hb-text-gray-700 hb-text-sm')}
            <span class="hb-text-11px hb-font-extrabold hb-text-gray-700 hb-tracking-wide text-uppercase hb-mt-0_5">COD</span>
          </div>
        </div>
      </div>
    </div>

  </div>
</footer>`;
  },

  render() {
    const el = document.getElementById('site-footer');
    if (!el) return;
    const node = replaceWithHTML(el, this.html());
    node.querySelectorAll('[data-policy]').forEach(function (b) {
      b.addEventListener('click', function () {
        const p = POLICIES[b.getAttribute('data-policy')];
        Modal.open(p.title, p.html);
      });
    });
  },

  init() {
    this.render();
    I18n.subscribe(() => this.render());
  }
};

/* ======================================================================
   NÚT LIÊN HỆ NỔI
   ====================================================================== */
function renderFloatingContact() {
  const el = document.getElementById('floating-contact');
  if (!el) return;
  replaceWithHTML(el, `
<div class="position-fixed hb-bottom-5 hb-right-5 hb-z-50 d-flex flex-column gap-2">
  <a href="tel:0359490221" class="hb-bg-green-500 text-white hb-w-10 hb-h-10 rounded-pill d-flex align-items-center justify-content-center hb-shadow-md hb-hover-bg-green-600 hb-transition-colors" aria-label="Call us">
    ${icon('BsTelephone', 18)}
  </a>
  <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="hb-bg-blue-600 text-white hb-w-10 hb-h-10 rounded-pill d-flex align-items-center justify-content-center hb-shadow-md hb-hover-bg-blue-700 hb-transition-colors" aria-label="Facebook">
    ${icon('BsFacebook', 18)}
  </a>
  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="hb-bg-gradient-to-br hb-from-purple-400 hb-via-pink-500 hb-to-red-500 text-white hb-w-10 hb-h-10 rounded-pill d-flex align-items-center justify-content-center hb-shadow-md hb-hover-opacity-90 hb-transition-opacity" aria-label="Instagram">
    ${icon('BsInstagram', 18)}
  </a>
</div>`);
}

/* ======================================================================
   KHỞI TẠO
   ====================================================================== */
function initLayout() {
  normalizeWhitespace(document.body);
  renderIcons(document.body);
  Navbar.init();
  CartPanel.init();
  Footer.init();
  renderFloatingContact();
}

/* ======================================================================
   BREADCRUMB dùng chung (components/Breadcrumb.tsx)
   items: [{ label, link?, action? }]  – action: tên hành động gắn qua data-bc-action
   ====================================================================== */
function breadcrumbHTML(items, className) {
  return `
<nav aria-label="Breadcrumb" class="hb-text-xs hb-text-gray-500 hb-mb-4 d-flex align-items-center hb-gap-1_5 flex-wrap ${className || ''}">
  ${items.map((item, index) => {
    const isLast = index === items.length - 1;
    let inner;
    if (item.link) {
      inner = `<a href="${url(item.link)}" ${item.action ? `data-bc-action="${item.action}"` : ''} class="hb-hover-text-rose-600 hb-transition-colors">${escapeHtml(item.label)}</a>`;
    } else if (item.action) {
      inner = `<button type="button" data-bc-action="${item.action}" class="hb-hover-text-rose-600 hb-transition-colors hb-cursor-pointer">${escapeHtml(item.label)}</button>`;
    } else {
      inner = `<span class="hb-text-gray-800 fw-medium text-truncate hb-max-w-200px hb-sm-max-w-xs hb-md-max-w-md">${escapeHtml(item.label)}</span>`;
    }
    return `
  <div class="d-flex align-items-center hb-gap-1_5">
    ${inner}
    ${!isLast ? `<span class="hb-text-gray-300 user-select-none">/</span>` : ''}
  </div>`;
  }).join('')}
</nav>`;
}
