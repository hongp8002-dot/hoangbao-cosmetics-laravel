# Hoàng Bảo Shop – bản HTML + Bootstrap + JavaScript

Bản này được chuyển từ source React + Tailwind (thư mục `src/`) sang **HTML thuần + Bootstrap 5.3 + JavaScript thuần**, giữ nguyên giao diện.
Không cần Node.js, không cần build.

## Cách chạy

- Cách 1: nhấp đúp vào `index.html`.
- Cách 2 (khuyên dùng khi code): mở thư mục bằng VS Code và bấm **Go Live** (extension Live Server).

## Các trang

| Trang (React)             | File HTML                     | JavaScript                         |
|---------------------------|-------------------------------|------------------------------------|
| `/`                       | `index.html`                  | `assets/js/pages/home.js`          |
| `/sale`                   | `sale.html`                   | `assets/js/pages/sale.js`          |
| `/products`               | `products.html`               | `assets/js/pages/products.js`      |
| `/product/:id`            | `product-detail.html?id=...`  | `assets/js/pages/product-detail.js`|
| `/checkout`               | `checkout.html`               | `assets/js/pages/checkout.js`      |
| `/order-tracking`         | `order-tracking.html`         | `assets/js/pages/order-tracking.js`|
| `/login`                  | `login.html`                  | `assets/js/pages/auth.js`          |
| `/register`               | `register.html`               | `assets/js/pages/auth.js`          |
| `/forgot-password`        | `forgot-password.html`        | `assets/js/pages/auth.js`          |
| `/profile`                | `profile.html`                | `assets/js/pages/profile.js`       |
| `/admin`                  | `admin.html`                  | `assets/js/pages/admin.js`         |
| `/about`                  | `about.html`                  | `assets/js/pages/about.js`         |
| `/contact`                | `contact.html`                | `assets/js/pages/contact.js`       |

## Cấu trúc thư mục

```
html-bootstrap/
├── *.html                     # mỗi trang một file
└── assets/
    ├── css/
    │   ├── vendor/bootstrap.min.css   # Bootstrap 5.3
    │   └── style.css                  # CSS riêng của shop (class hb-*)
    ├── js/
    │   ├── vendor/bootstrap.bundle.min.js
    │   ├── data/products.js, categories.js, brands.js   # dữ liệu (chuyển từ src/data/*.json)
    │   ├── i18n-data.js       # bản dịch VI / EN / ZH
    │   ├── icons.js           # icon SVG (Lucide + Bootstrap Icons) – dùng icon('Tên', size, 'class')
    │   ├── common.js          # giỏ hàng (Cart), tài khoản (Auth), đa ngôn ngữ (I18n), hàm tiện ích
    │   ├── layout.js          # Header/Navbar, menu mobile, giỏ hàng trượt, Footer, modal chính sách
    │   └── pages/*.js         # code riêng từng trang
    ├── img/                   # logo, ảnh banner đăng nhập, ảnh trang Giới thiệu
    └── video/                 # video_nhansac.mp4
```

## Về CSS

- Class của **Bootstrap** được dùng ở những chỗ có giá trị giống hệt bản gốc
  (`d-flex`, `position-relative`, `w-100`, `text-center`, `rounded-pill`, `object-fit-cover`, `p-3`...).
- Những kiểu mà Bootstrap không có (màu hồng rose/pink, cỡ chữ `text-[11px]`, bo góc `rounded-2xl`, đổ bóng, hover,
  responsive `sm:`/`lg:`/`xl:`, gradient...) nằm trong `assets/css/style.css` với tiền tố **`hb-`**, ví dụ:
  - `hb-text-rose-600` – chữ màu hồng đậm
  - `hb-hover-bg-rose-600` – nền hồng khi rê chuột
  - `hb-md-flex` – `display:flex` từ màn hình ≥ 768px
  - `hb-lg-grid-cols-4` – lưới 4 cột từ màn hình ≥ 1024px
- `style.css` chỉ chứa những class đang được dùng. Nếu thêm giao diện mới, hãy dùng class Bootstrap
  hoặc viết thêm CSS ở cuối file.

## Dữ liệu & chức năng

- Giỏ hàng, tài khoản đăng nhập, ngôn ngữ, đơn hàng đã đặt được lưu trong `localStorage`
  (cùng tên khóa với bản React: `cart`, `currentUser`, `token`, `i18nextLng`, `orders_<sđt>`, `all_placed_orders`).
- Đăng nhập / đăng ký vẫn gọi API `http://localhost:8080/api/auth/...` như bản React
  (sửa `API_BASE` trong `assets/js/pages/auth.js` khi có backend).
- Ảnh sản phẩm lấy từ Cloudinary như cũ.

## Video

Bốn video lớn (`videobanner.mp4`, `bannerSale.mp4`, `About/video4.mp4`, `About/video5.mp4`) được đọc
từ `../src/assets/video/` (thư mục của project React). Nếu tách thư mục `html-bootstrap` ra chỗ khác,
hãy chép thư mục `src/assets/video` vào `html-bootstrap/assets/video`.

## Khác với bản React

- Đã **bỏ mục "Tin tức & Cẩm nang"** (menu trên, menu mobile, link "Tips & Cẩm nang" ở footer,
  trang `/tips`, `/blog`) theo thống nhất của nhóm. Mọi phần còn lại giữ nguyên giao diện.
