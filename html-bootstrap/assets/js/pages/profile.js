/* ==========================================================================
   TÀI KHOẢN CỦA TÔI (profile.html) – Giao diện tối giản, vuông vức, mặc định
   ========================================================================== */

(function () {
  initLayout();

  const root = document.getElementById("profile-root");
  if (!root) return;

  let currentUser = Auth.getUser();

  function getUserData(u) {
    if (!u) return null;
    return {
      name: u.name || u.fullName || "Khách Hàng",
      email: u.email || "khachhang@gmail.com",
      phone: u.phone || u.phoneNumber || "0359490221",
      address:
        u.address || "140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP. HCM",
      gender: u.gender || "female",
      birthday: u.birthday || "2000-01-15",
      avatar:
        u.avatar ||
        "https://i.pinimg.com/236x/c6/e5/65/c6e56503cfdd87da299f72dc416023d4.jpg",
    };
  }

  function getAddresses(u) {
    try {
      const saved = localStorage.getItem("hb_user_addresses");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      {
        id: 1,
        name: u.name,
        phone: u.phone,
        address: u.address,
        isDefault: true,
        type: "Nhà riêng",
      },
      {
        id: 2,
        name: u.name,
        phone: u.phone,
        address:
          "Tòa nhà Innovation, Công viên Phần mềm Quang Trung, Q. 12, TP. HCM",
        isDefault: false,
        type: "Văn phòng",
      },
    ];
  }

  function saveAddresses(list) {
    try {
      localStorage.setItem("hb_user_addresses", JSON.stringify(list));
    } catch (e) {}
  }

  function getOrders(u) {
    try {
      const saved = localStorage.getItem("orders");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [
      {
        id: "HBC-82914",
        date: "28/09/2026",
        status: "shipping",
        statusText: "ĐANG VẬN CHUYỂN",
        total: 580000,
        items: [
          {
            name: "Hũ Kem Dưỡng Ẩm Chuyên Sâu Cho Da Khô Cetaphil Moisturizing Cream 566g",
            price: 435000,
            quantity: 1,
            image:
              "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&q=80&auto=format&fit=crop",
          },
          {
            name: "Son Kem Lì Mịn Mượt Môi Dưỡng Ẩm Hoàng Bảo",
            price: 145000,
            quantity: 1,
            image:
              "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=200&q=80&auto=format&fit=crop",
          },
        ],
      },
      {
        id: "HBC-71822",
        date: "15/09/2026",
        status: "delivered",
        statusText: "HOÀN THÀNH",
        total: 760000,
        items: [
          {
            name: "Sữa Rửa Mặt Dịu Nhẹ Cho Da Nhạy Cảm Cetaphil Gentle Skin Cleanser",
            price: 360000,
            quantity: 1,
            image:
              "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&q=80&auto=format&fit=crop",
          },
          {
            name: "Kem Chống Nắng Dịu Nhẹ Nâng Tone Kiềm Dầu SPF50+",
            price: 400000,
            quantity: 1,
            image:
              "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=200&q=80&auto=format&fit=crop",
          },
        ],
      },
    ];
  }

  // ==========================================================================
  // GIAO DIỆN CHƯA ĐĂNG NHẬP
  // ==========================================================================
  function renderGuest() {
    setHTML(
      root,
      `
      <div class="hb-bg-gray-50 py-5 min-vh-100">
        <div class="container" style="max-width: 550px;">
          <div class="bg-white border rounded-0 p-4 text-center">
            <h5 class="fw-bold mb-2">Vui lòng đăng nhập</h5>
            <p class="text-secondary small mb-4">Bạn cần đăng nhập để quản lý thông tin tài khoản và đơn hàng của mình.</p>
            <div class="d-flex justify-content-center gap-2 mb-3">
              <a href="login.html" class="btn btn-danger rounded-0 px-4 py-2 text-uppercase fw-semibold" style="font-size: 13px;">Đăng Nhập</a>
              <a href="register.html" class="btn btn-outline-secondary rounded-0 px-4 py-2 text-uppercase fw-semibold" style="font-size: 13px;">Đăng Ký</a>
            </div>
            <div class="border-top pt-3 mt-3">
              <button id="btn-demo-login" class="btn btn-sm btn-link text-danger text-decoration-none">
                Đăng nhập nhanh với tài khoản mẫu (0359490221 / 123456)
              </button>
            </div>
          </div>
        </div>
      </div>
    `,
    );

    document
      .getElementById("btn-demo-login")
      ?.addEventListener("click", function () {
        const demoUser = {
          name: "Hoàng Bảo",
          email: "hbao4142@gmail.com",
          phone: "0359490221",
          address: "140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP. HCM",
          gender: "female",
          birthday: "2000-08-15",
        };
        localStorage.setItem("currentUser", JSON.stringify(demoUser));
        currentUser = demoUser;
        renderApp();
      });
  }

  // ==========================================================================
  // GIAO DIỆN ĐÃ ĐĂNG NHẬP (VUÔNG VẮN, MẶC ĐỊNH, ĐƠN GIẢN)
  // ==========================================================================
  function renderApp() {
    const user = getUserData(currentUser);
    const orders = getOrders(user);
    const addresses = getAddresses(user);

    let currentTab = "profile"; // 'profile' | 'address' | 'password' | 'orders'
    let orderFilter = "all";

    setHTML(
      root,
      `
      <div class="hb-bg-gray-50 py-4 min-vh-100 text-dark">
        <div class="container" style="max-width: 1100px;">
          <!-- Breadcrumb đơn giản -->
          <nav class="small text-secondary mb-3">
            <a href="index.html" class="text-secondary text-decoration-none">Trang chủ</a> / 
            <span class="text-dark fw-medium">Tài khoản của tôi</span>
          </nav>

          <div class="row g-3">
            <!-- CỘT TRÁI: SIDEBAR -->
            <div class="col-12 col-md-3">
              <div class="bg-white border rounded-0 p-3 mb-3">
                <!-- Avatar + Tên người dùng -->
                <div class="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom">
                  <img
                    id="side-avatar"
                    src="${user.avatar}"
                    alt="avatar"
                    class="rounded-circle border"
                    style="width: 48px; height: 48px; object-fit: cover;"
                    onerror="imgFallback(this)"
                  />
                  <div class="overflow-hidden">
                    <div class="fw-bold text-dark text-truncate" id="side-user-name" style="font-size: 14px;">
                      ${escapeHtml(user.name)}
                    </div>
                    <a href="javascript:void(0)" id="btn-edit-shortcut" class="text-secondary small text-decoration-none d-flex align-items-center gap-1" style="font-size: 12px;">
                      ${icon("User", 12)} Sửa hồ sơ
                    </a>
                  </div>
                </div>

                <!-- Danh mục menu dọc đơn giản -->
                <div class="sidebar-menu small">
                  <div class="fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                    ${icon("User", 16, "text-primary")}
                    <span>Tài Khoản Của Tôi</span>
                  </div>
                  <ul class="list-unstyled ps-4 mb-3 space-y-1">
                    <li class="py-1">
                      <a href="javascript:void(0)" data-nav="profile" class="nav-item-link text-decoration-none fw-semibold text-danger">
                        Hồ Sơ
                      </a>
                    </li>
                    <li class="py-1">
                      <a href="javascript:void(0)" data-nav="address" class="nav-item-link text-decoration-none text-secondary">
                        Địa Chỉ
                      </a>
                    </li>
                    <li class="py-1">
                      <a href="javascript:void(0)" data-nav="password" class="nav-item-link text-decoration-none text-secondary">
                        Đổi Mật Khẩu
                      </a>
                    </li>
                  </ul>

                  <div class="fw-bold text-dark mb-2 d-flex align-items-center gap-2 border-top pt-2">
                    ${icon("Package", 16, "text-danger")}
                    <a href="javascript:void(0)" data-nav="orders" class="nav-item-link text-decoration-none text-dark">
                      Đơn Mua
                    </a>
                  </div>

                  <div class="border-top pt-2 mt-2">
                    <button id="btn-logout" class="btn btn-sm btn-link text-secondary text-decoration-none p-0 d-flex align-items-center gap-2" style="font-size: 13px;">
                      ${icon("LogOut", 15)} Đăng xuất
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- CỘT PHẢI: NỘI DUNG CHÍNH -->
            <div class="col-12 col-md-9">
              <div class="bg-white border rounded-0 p-4" id="main-panel">
                <!-- Nội dung từng tab sẽ render ở đây -->
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Thêm địa chỉ mới -->
      <div class="modal fade" id="modal-address" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content rounded-0 border">
            <div class="modal-header rounded-0 bg-light py-2 px-3 border-bottom">
              <h6 class="modal-title fw-bold text-dark mb-0">Địa Chỉ Mới</h6>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form id="form-address-modal">
              <div class="modal-body p-3">
                <div class="mb-3">
                  <label class="form-label small fw-semibold text-secondary mb-1">Họ và tên</label>
                  <input type="text" name="name" required class="form-control form-control-sm rounded-0" placeholder="Nguyễn Văn A" value="${escapeHtml(user.name)}" />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-semibold text-secondary mb-1">Số điện thoại</label>
                  <input type="tel" name="phone" required class="form-control form-control-sm rounded-0" placeholder="0359xxxxxx" value="${escapeHtml(user.phone)}" />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-semibold text-secondary mb-1">Địa chỉ cụ thể</label>
                  <textarea name="address" required rows="2" class="form-control form-control-sm rounded-0" placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"></textarea>
                </div>
                <div class="mb-2">
                  <label class="form-label small fw-semibold text-secondary mb-1">Loại địa chỉ</label>
                  <div class="d-flex gap-3">
                    <label class="small cursor-pointer"><input type="radio" name="type" value="Nhà riêng" checked> Nhà riêng</label>
                    <label class="small cursor-pointer"><input type="radio" name="type" value="Văn phòng"> Văn phòng</label>
                  </div>
                </div>
              </div>
              <div class="modal-footer rounded-0 bg-light py-2 px-3">
                <button type="button" class="btn btn-sm btn-secondary rounded-0 px-3" data-bs-dismiss="modal">Trở Lại</button>
                <button type="submit" class="btn btn-sm btn-danger rounded-0 px-4">Hoàn Thành</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `,
    );

    const panel = document.getElementById("main-panel");

    // ========================================================================
    // TAB: HỒ SƠ CỦA TÔI
    // ========================================================================
    function renderProfileTab() {
      panel.innerHTML = `
        <div class="border-bottom pb-3 mb-4">
          <h5 class="fw-bold mb-1 text-dark" style="font-size: 18px;">Hồ Sơ Của Tôi</h5>
          <div class="text-secondary small">Quản lý thông tin hồ sơ để bảo mật tài khoản</div>
        </div>

        <form id="form-user-profile">
          <div class="row">
            <!-- Cột trái: Form thông tin -->
            <div class="col-12 col-lg-8 pe-lg-4">
              <div class="mb-3 row align-items-center">
                <label class="col-sm-3 col-form-label text-sm-end small text-secondary">Tên đăng nhập</label>
                <div class="col-sm-9">
                  <span class="small fw-semibold text-dark">${escapeHtml(user.phone)}</span>
                </div>
              </div>

              <div class="mb-3 row align-items-center">
                <label class="col-sm-3 col-form-label text-sm-end small text-secondary">Tên</label>
                <div class="col-sm-9">
                  <input type="text" name="name" required class="form-control form-control-sm rounded-0" value="${escapeHtml(user.name)}" />
                </div>
              </div>

              <div class="mb-3 row align-items-center">
                <label class="col-sm-3 col-form-label text-sm-end small text-secondary">Email</label>
                <div class="col-sm-9">
                  <input type="email" name="email" required class="form-control form-control-sm rounded-0" value="${escapeHtml(user.email)}" />
                </div>
              </div>

              <div class="mb-3 row align-items-center">
                <label class="col-sm-3 col-form-label text-sm-end small text-secondary">Số điện thoại</label>
                <div class="col-sm-9">
                  <input type="tel" name="phone" required class="form-control form-control-sm rounded-0" value="${escapeHtml(user.phone)}" />
                </div>
              </div>

              <div class="mb-3 row align-items-center">
                <label class="col-sm-3 col-form-label text-sm-end small text-secondary">Giới tính</label>
                <div class="col-sm-9">
                  <div class="d-flex gap-3 small">
                    <label class="cursor-pointer d-flex align-items-center gap-1">
                      <input type="radio" name="gender" value="male" ${user.gender === "male" ? "checked" : ""}> Nam
                    </label>
                    <label class="cursor-pointer d-flex align-items-center gap-1">
                      <input type="radio" name="gender" value="female" ${user.gender === "female" ? "checked" : ""}> Nữ
                    </label>
                    <label class="cursor-pointer d-flex align-items-center gap-1">
                      <input type="radio" name="gender" value="other" ${user.gender === "other" ? "checked" : ""}> Khác
                    </label>
                  </div>
                </div>
              </div>

              <div class="mb-3 row align-items-center">
                <label class="col-sm-3 col-form-label text-sm-end small text-secondary">Ngày sinh</label>
                <div class="col-sm-9">
                  <input type="date" name="birthday" class="form-control form-control-sm rounded-0" value="${user.birthday || "2000-01-15"}" />
                </div>
              </div>

              <div class="mb-4 row align-items-center">
                <label class="col-sm-3 col-form-label text-sm-end small text-secondary">Địa chỉ</label>
                <div class="col-sm-9">
                  <input type="text" name="address" class="form-control form-control-sm rounded-0" value="${escapeHtml(user.address)}" />
                </div>
              </div>

              <div class="row">
                <div class="col-sm-9 offset-sm-3">
                  <button type="submit" class="btn btn-danger rounded-0 px-4 py-2" style="font-size: 13px;">
                    Lưu Thay Đổi
                  </button>
                  <span id="save-msg" class="text-success small ms-2 d-none">Đã cập nhật hồ sơ!</span>
                </div>
              </div>
            </div>

            <!-- Cột phải: Avatar đơn giản -->
            <div class="col-12 col-lg-4 border-start-lg ps-lg-4 d-flex flex-column align-items-center justify-content-center text-center mt-4 mt-lg-0">
              <div class="mb-3">
                <img
                  id="user-avatar-preview"
                  src="${user.avatar}"
                  alt="Avatar"
                  class="rounded-circle border"
                  style="width: 100px; height: 100px; object-fit: cover;"
                  onerror="imgFallback(this)"
                />
              </div>
              <label class="btn btn-sm btn-outline-secondary rounded-0 px-3 py-1 mb-2" style="font-size: 12px; cursor: pointer;">
                Chọn Ảnh
                <input type="file" id="avatar-file" accept="image/*" class="d-none" />
              </label>
              <div class="text-secondary" style="font-size: 11px;">
                Dung lượng file tối đa 1 MB<br>Định dạng: .JPEG, .PNG
              </div>
            </div>
          </div>
        </form>
      `;

      // Form update
      const form = document.getElementById("form-user-profile");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const f = new FormData(form);
        user.name = f.get("name").trim();
        user.email = f.get("email").trim();
        user.phone = f.get("phone").trim();
        user.gender = f.get("gender");
        user.birthday = f.get("birthday");
        user.address = f.get("address").trim();

        currentUser = { ...currentUser, ...user };
        localStorage.setItem("currentUser", JSON.stringify(currentUser));

        document.getElementById("side-user-name").textContent = user.name;
        const msg = document.getElementById("save-msg");
        if (msg) {
          msg.classList.remove("d-none");
          setTimeout(() => msg.classList.add("d-none"), 2500);
        }
        Navbar.render();
      });

      // Upload avatar
      const fileInput = document.getElementById("avatar-file");
      fileInput?.addEventListener("change", function () {
        const file = this.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = function (evt) {
            const url = evt.target.result;
            user.avatar = url;
            currentUser.avatar = url;
            localStorage.setItem("currentUser", JSON.stringify(currentUser));
            document.getElementById("user-avatar-preview").src = url;
            document.getElementById("side-avatar").src = url;
          };
          reader.readAsDataURL(file);
        }
      });
    }

    // ========================================================================
    // TAB: ĐỊA CHỈ
    // ========================================================================
    function renderAddressTab() {
      panel.innerHTML = `
        <div class="d-flex align-items-center justify-content-between border-bottom pb-3 mb-4">
          <div>
            <h5 class="fw-bold mb-1 text-dark" style="font-size: 18px;">Địa Chỉ Của Tôi</h5>
            <div class="text-secondary small">Địa chỉ nhận hàng mặc định cho các đơn mua</div>
          </div>
          <button type="button" class="btn btn-sm btn-danger rounded-0 px-3 py-2" data-bs-toggle="modal" data-bs-target="#modal-address" style="font-size: 13px;">
            + Thêm Địa Chỉ Mới
          </button>
        </div>

        <div class="address-list">
          ${addresses
            .map(
              (addr) => `
            <div class="border rounded-0 p-3 mb-3 bg-white">
              <div class="d-flex justify-content-between align-items-start mb-1">
                <div>
                  <span class="fw-bold text-dark small">${escapeHtml(addr.name)}</span>
                  <span class="text-secondary small mx-1">|</span>
                  <span class="text-secondary small">${escapeHtml(addr.phone)}</span>
                  <span class="badge bg-light text-secondary border rounded-0 ms-2" style="font-size: 11px;">${addr.type}</span>
                </div>
                <div class="small">
                  ${
                    !addr.isDefault
                      ? `
                    <button class="btn btn-sm btn-link text-danger text-decoration-none p-0 me-2 btn-def" data-id="${addr.id}" style="font-size: 12px;">Thiết lập mặc định</button>
                    <button class="btn btn-sm btn-link text-secondary text-decoration-none p-0 btn-del" data-id="${addr.id}" style="font-size: 12px;">Xóa</button>
                  `
                      : `
                    <span class="badge bg-danger rounded-0" style="font-size: 11px;">Mặc định</span>
                  `
                  }
                </div>
              </div>
              <div class="small text-secondary mb-0">
                ${escapeHtml(addr.address)}
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      `;

      panel.querySelectorAll(".btn-def").forEach((btn) => {
        btn.addEventListener("click", function () {
          const id = Number(this.getAttribute("data-id"));
          addresses.forEach((a) => (a.isDefault = a.id === id));
          const def = addresses.find((a) => a.id === id);
          if (def) {
            user.address = def.address;
            currentUser.address = def.address;
            localStorage.setItem("currentUser", JSON.stringify(currentUser));
          }
          saveAddresses(addresses);
          renderAddressTab();
        });
      });

      panel.querySelectorAll(".btn-del").forEach((btn) => {
        btn.addEventListener("click", function () {
          const id = Number(this.getAttribute("data-id"));
          const idx = addresses.findIndex((a) => a.id === id);
          if (idx !== -1) {
            addresses.splice(idx, 1);
            saveAddresses(addresses);
            renderAddressTab();
          }
        });
      });
    }

    // Modal submit address
    const modalForm = document.getElementById("form-address-modal");
    modalForm?.addEventListener("submit", function (e) {
      e.preventDefault();
      const f = new FormData(modalForm);
      addresses.push({
        id: Date.now(),
        name: f.get("name").trim(),
        phone: f.get("phone").trim(),
        address: f.get("address").trim(),
        type: f.get("type") || "Nhà riêng",
        isDefault: addresses.length === 0,
      });
      saveAddresses(addresses);
      const m = bootstrap.Modal.getInstance(
        document.getElementById("modal-address"),
      );
      if (m) m.hide();
      modalForm.reset();
      if (currentTab === "address") renderAddressTab();
    });

    // ========================================================================
    // TAB: ĐỔI MẬT KHẨU
    // ========================================================================
    function renderPasswordTab() {
      panel.innerHTML = `
        <div class="border-bottom pb-3 mb-4">
          <h5 class="fw-bold mb-1 text-dark" style="font-size: 18px;">Đổi Mật Khẩu</h5>
          <div class="text-secondary small">Để bảo mật tài khoản, vui lòng không chia sẻ mật khẩu cho người khác</div>
        </div>

        <form id="form-pwd" style="max-width: 500px;">
          <div class="mb-3 row align-items-center">
            <label class="col-sm-4 col-form-label text-sm-end small text-secondary">Mật khẩu hiện tại</label>
            <div class="col-sm-8">
              <input type="password" name="oldP" required class="form-control form-control-sm rounded-0" />
            </div>
          </div>
          <div class="mb-3 row align-items-center">
            <label class="col-sm-4 col-form-label text-sm-end small text-secondary">Mật khẩu mới</label>
            <div class="col-sm-8">
              <input type="password" name="newP" required minlength="6" class="form-control form-control-sm rounded-0" />
            </div>
          </div>
          <div class="mb-3 row align-items-center">
            <label class="col-sm-4 col-form-label text-sm-end small text-secondary">Xác nhận mật khẩu</label>
            <div class="col-sm-8">
              <input type="password" name="confirmP" required minlength="6" class="form-control form-control-sm rounded-0" />
            </div>
          </div>
          <div class="row">
            <div class="col-sm-8 offset-sm-4">
              <button type="submit" class="btn btn-danger rounded-0 px-4 py-2" style="font-size: 13px;">
                Xác Nhận
              </button>
              <div id="pwd-msg" class="small mt-2 d-none"></div>
            </div>
          </div>
        </form>
      `;

      const form = document.getElementById("form-pwd");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const msg = document.getElementById("pwd-msg");
        if (form.newP.value !== form.confirmP.value) {
          msg.className = "small mt-2 text-danger";
          msg.textContent = "Mật khẩu xác nhận không trùng khớp!";
          msg.classList.remove("d-none");
          return;
        }
        msg.className = "small mt-2 text-success";
        msg.textContent = "Đã đổi mật khẩu thành công!";
        msg.classList.remove("d-none");
        form.reset();
      });
    }

    // ========================================================================
    // TAB: ĐƠN MUA
    // ========================================================================
    function renderOrdersTab() {
      const filtered = orders.filter((o) => {
        if (orderFilter === "all") return true;
        return o.status === orderFilter;
      });

      panel.innerHTML = `
        <!-- Thanh trạng thái đơn ngang kiểu Shopee -->
        <div class="d-flex border-bottom mb-4 text-center overflow-auto" style="white-space: nowrap;">
          <a href="javascript:void(0)" data-filter="all" class="order-tab flex-fill py-2 text-decoration-none border-bottom border-2 ${orderFilter === "all" ? "border-danger text-danger fw-bold" : "border-transparent text-dark"}" style="font-size: 14px;">
            Tất cả (${orders.length})
          </a>
          <a href="javascript:void(0)" data-filter="shipping" class="order-tab flex-fill py-2 text-decoration-none border-bottom border-2 ${orderFilter === "shipping" ? "border-danger text-danger fw-bold" : "border-transparent text-dark"}" style="font-size: 14px;">
            Đang giao (${orders.filter((o) => o.status === "shipping").length})
          </a>
          <a href="javascript:void(0)" data-filter="delivered" class="order-tab flex-fill py-2 text-decoration-none border-bottom border-2 ${orderFilter === "delivered" ? "border-danger text-danger fw-bold" : "border-transparent text-dark"}" style="font-size: 14px;">
            Hoàn thành (${orders.filter((o) => o.status === "delivered").length})
          </a>
          <a href="javascript:void(0)" data-filter="cancelled" class="order-tab flex-fill py-2 text-decoration-none border-bottom border-2 ${orderFilter === "cancelled" ? "border-danger text-danger fw-bold" : "border-transparent text-dark"}" style="font-size: 14px;">
            Đã hủy (0)
          </a>
        </div>

        <div class="orders-box">
          ${
            filtered.length === 0
              ? `
            <div class="text-center py-5 text-secondary">
              <div class="mb-2">${icon("Package", 40, "text-secondary")}</div>
              <p class="small mb-3">Chưa có đơn hàng nào</p>
              <a href="products.html" class="btn btn-sm btn-danger rounded-0 px-4">Mua Sắm Ngay</a>
            </div>
          `
              : filtered
                  .map(
                    (order) => `
            <div class="border rounded-0 p-3 mb-3 bg-white">
              <!-- Header đơn -->
              <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                <span class="small fw-bold text-dark">MÃ ĐƠN: <span class="text-danger">${order.id}</span> • <span class="text-secondary fw-normal">${order.date}</span></span>
                <span class="small fw-bold ${order.status === "delivered" ? "text-success" : "text-danger"}">${order.statusText}</span>
              </div>

              <!-- Danh sách mặt hàng -->
              <div class="order-items mb-3">
                ${order.items
                  .map(
                    (item) => `
                  <div class="d-flex align-items-center justify-content-between py-2 border-bottom border-light">
                    <div class="d-flex align-items-center gap-3">
                      <img src="${item.image}" alt="${escapeHtml(item.name)}" class="border" style="width: 55px; height: 55px; object-fit: cover;" onerror="imgFallback(this)" />
                      <div>
                        <div class="small fw-semibold text-dark text-truncate" style="max-width: 450px;">${escapeHtml(item.name)}</div>
                        <div class="text-secondary" style="font-size: 12px;">Số lượng: x${item.quantity}</div>
                      </div>
                    </div>
                    <div class="small text-danger fw-bold">${formatVND(item.price)}₫</div>
                  </div>
                `,
                  )
                  .join("")}
              </div>

              <!-- Footer đơn: tổng tiền & nút hành động -->
              <div class="d-flex justify-content-between align-items-center pt-2">
                <div class="small text-secondary">
                  Thành tiền: <span class="text-danger fw-bold fs-6">${formatVND(order.total)}₫</span>
                </div>
                <div class="d-flex gap-2">
                  <a href="order-tracking.html?orderId=${order.id}" class="btn btn-sm btn-outline-danger rounded-0 px-3" style="font-size: 12px;">
                    Theo Dõi Đơn
                  </a>
                  <a href="products.html" class="btn btn-sm btn-danger rounded-0 px-3" style="font-size: 12px;">
                    Mua Lại
                  </a>
                </div>
              </div>
            </div>
          `,
                  )
                  .join("")
          }
        </div>
      `;

      panel.querySelectorAll(".order-tab").forEach((tab) => {
        tab.addEventListener("click", function () {
          orderFilter = this.getAttribute("data-filter");
          renderOrdersTab();
        });
      });
    }

    // Switch tab handler
    function switchTab(name) {
      currentTab = name;

      // Update sidebar active link
      document.querySelectorAll(".nav-item-link").forEach((link) => {
        const isCurrent = link.getAttribute("data-nav") === name;
        link.className = `nav-item-link text-decoration-none ${isCurrent ? "fw-bold text-danger" : "text-secondary"}`;
      });

      if (name === "profile") renderProfileTab();
      else if (name === "address") renderAddressTab();
      else if (name === "password") renderPasswordTab();
      else if (name === "orders") renderOrdersTab();
    }

    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", function () {
        switchTab(this.getAttribute("data-nav"));
      });
    });

    document
      .getElementById("btn-edit-shortcut")
      ?.addEventListener("click", () => switchTab("profile"));

    document
      .getElementById("btn-logout")
      ?.addEventListener("click", function () {
        if (confirm("Bạn có muốn đăng xuất không?")) {
          localStorage.removeItem("currentUser");
          localStorage.removeItem("token");
          navigate("/");
        }
      });

    switchTab("profile");
  }

  // Khởi động
  if (!currentUser) renderGuest();
  else renderApp();
})();
