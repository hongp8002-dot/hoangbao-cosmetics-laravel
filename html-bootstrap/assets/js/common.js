/* ==========================================================================
   COMMON – hàm tiện ích dùng chung cho mọi trang
   (thay cho CartContext, i18n, các hàm getImageUrl... của bản React)
   ========================================================================== */

/* ---------- Ảnh ---------- */
const CLOUDINARY_BASE_URL = 'https://res.cloudinary.com/hb22fnuq/image/upload';
const DEFAULT_PLACEHOLDER = 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80&auto=format&fit=crop';

/** Tạo URL ảnh (Cloudinary) từ đường dẫn tương đối trong products.json */
function getImageUrl(path) {
  if (!path) return DEFAULT_PLACEHOLDER;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.includes('assets/')) return path;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return CLOUDINARY_BASE_URL + '/' + cleanPath;
}

/** Ảnh lỗi -> dùng ảnh mặc định (gắn vào onerror của thẻ img) */
function imgFallback(img) {
  img.onerror = null;
  img.src = DEFAULT_PLACEHOLDER;
}

/* ---------- Định dạng ---------- */
function formatVND(n) {
  return Number(n).toLocaleString('vi-VN');
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Giá gốc & % giảm giá (giống logic trong các component React) */
function getOrigPrice(product) {
  return product.originalPrice && product.originalPrice > product.price
    ? product.originalPrice
    : Math.round((product.price * 1.25) / 1000) * 1000;
}
function getDiscountPercent(product) {
  const orig = getOrigPrice(product);
  return Math.round(((orig - product.price) / orig) * 100);
}

/* ---------- Đường dẫn giữa các trang ---------- */
const ROUTES = {
  '/': 'index.html',
  '/sale': 'sale.html',
  '/products': 'products.html',
  '/checkout': 'checkout.html',
  '/order-tracking': 'order-tracking.html',
  '/tips': 'tips.html',
  '/contact': 'contact.html',
  '/about': 'about.html',
  '/login': 'login.html',
  '/register': 'register.html',
  '/forgot-password': 'forgot-password.html',
  '/profile': 'profile.html',
  '/admin': 'admin.html'
};

/** Chuyển đường dẫn kiểu React Router ("/products?cat=...") sang file .html */
function url(path) {
  if (path.startsWith('/product/')) {
    return 'product-detail.html?id=' + encodeURIComponent(path.slice('/product/'.length));
  }
  const q = path.indexOf('?');
  const base = q >= 0 ? path.slice(0, q) : path;
  const query = q >= 0 ? path.slice(q + 1) : '';
  const file = ROUTES[base] || base;
  if (!query) return file;
  const params = new URLSearchParams(query);
  return file + '?' + params.toString();
}

function productUrl(id) {
  return url('/product/' + id);
}

/** Trang hiện tại (dùng để tô đậm menu) -> trả về path kiểu "/products" */
function currentPath() {
  const file = location.pathname.split('/').pop() || 'index.html';
  if (file === 'product-detail.html') return '/product';
  for (const p in ROUTES) {
    if (ROUTES[p] === file) return p;
  }
  return '/';
}

function navigate(path) {
  location.href = url(path);
}

/* ---------- Tài khoản (localStorage) ---------- */
const Auth = {
  getUser() {
    try {
      const u = localStorage.getItem('currentUser');
      return u ? JSON.parse(u) : null;
    } catch (e) {
      return null;
    }
  }
};

/* ---------- Giỏ hàng (thay cho CartContext) ---------- */
const Cart = {
  items: [],
  isOpen: false,
  listeners: [],

  load() {
    try {
      const stored = localStorage.getItem('cart');
      this.items = stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Lỗi khi đọc giỏ hàng từ localStorage:', e);
      this.items = [];
    }
  },
  save() {
    localStorage.setItem('cart', JSON.stringify(this.items));
    this.listeners.forEach(fn => fn());
  },
  subscribe(fn) {
    this.listeners.push(fn);
  },

  totalQuantity() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  },
  subtotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  open() {
    this.isOpen = true;
    this.listeners.forEach(fn => fn());
  },
  close() {
    this.isOpen = false;
    this.listeners.forEach(fn => fn());
  },

  add(product, size, quantity) {
    quantity = quantity || 1;
    const idx = this.items.findIndex(item => item.id === product.id && item.size === size);
    if (idx > -1) {
      this.items[idx].quantity += quantity;
    } else {
      this.items.push(Object.assign({}, product, {
        quantity: quantity,
        size: size,
        cartItemId: product.id + '-' + (size || '') + '-' + Date.now()
      }));
    }
    this.isOpen = true; // Tự động mở giỏ hàng khi thêm thành công
    this.save();
  },
  remove(cartItemId) {
    this.items = this.items.filter(item => item.cartItemId !== cartItemId);
    this.save();
  },
  updateQuantity(cartItemId, newQuantity) {
    if (newQuantity <= 0) {
      this.remove(cartItemId);
      return;
    }
    this.items = this.items.map(item =>
      item.cartItemId === cartItemId ? Object.assign({}, item, { quantity: newQuantity }) : item
    );
    this.save();
  },
  clear() {
    this.items = [];
    this.save();
  }
};
Cart.load();

/* ---------- Ngôn ngữ (Mặc định Tiếng Việt) ---------- */
const I18n = {
  language: 'vi',
  listeners: [],
  t(key, fallback) {
    const get = (dict) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), dict);
    const vi = get(LOCALES.vi);
    return vi !== undefined ? vi : (fallback || key);
  },
  subscribe(fn) {
    if (typeof fn === 'function') this.listeners.push(fn);
  },
  detect() {},
  changeLanguage() {}
};
const t = (key, fallback) => I18n.t(key, fallback);

/* ---------- Khóa cuộn trang ---------- */
function lockScroll(lock, includeHtml) {
  document.body.style.overflow = lock ? 'hidden' : '';
  if (includeHtml !== false) document.documentElement.style.overflow = lock ? 'hidden' : '';
}

/* ---------- Đồng bộ dữ liệu Admin (Sản phẩm & Loại sản phẩm) ---------- */
function syncAdminData() {
  try {
    const customCats = localStorage.getItem('hb_custom_categories');
    if (customCats && typeof CATEGORIES !== 'undefined') {
      const parsed = JSON.parse(customCats);
      if (Array.isArray(parsed) && parsed.length > 0) {
        CATEGORIES.splice(0, CATEGORIES.length, ...parsed);
      }
    }
  } catch (e) {}

  try {
    const customProds = localStorage.getItem('hb_custom_products');
    if (customProds && typeof PRODUCTS !== 'undefined') {
      const parsed = JSON.parse(customProds);
      if (Array.isArray(parsed) && parsed.length > 0) {
        PRODUCTS.splice(0, PRODUCTS.length, ...parsed);
      }
    }
  } catch (e) {}
}
syncAdminData();
