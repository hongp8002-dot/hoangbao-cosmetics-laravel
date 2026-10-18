/* ==========================================================================
   LIÊN HỆ (contact.html) – xử lý form gửi tin nhắn
   ========================================================================== */
initLayout();

(function () {
  const box = document.getElementById('contact-box');
  const form = document.getElementById('contact-form');

  function showSuccess(name) {
    const success = createFromHTML(`
      <div id="contact-success" class="hb-py-10 hb-px-6 text-center hb-rounded-lg hb-bg-pink-50-50 hb-border hb-border-pink-200">
        <div class="hb-w-12 hb-h-12 hb-bg-pink-500 text-white hb-rounded-md d-flex align-items-center justify-content-center hb-mx-auto hb-mb-4 hb-shadow-sm">
          ${icon('BsCheckCircleFill', 24)}
        </div>
        <h4 class="hb-text-xl fw-bold hb-text-gray-900 hb-mb-2">Đã gửi tin nhắn thành công!</h4>
        <p class="hb-text-gray-600 hb-text-sm hb-max-w-md hb-mx-auto hb-mb-6 hb-leading-relaxed">
          Cảm ơn bạn <span class="fw-semibold hb-text-gray-900">${escapeHtml(name)}</span> đã liên hệ. Đội ngũ tư vấn của Hoàng Bảo Cosmetics sẽ liên hệ lại với bạn trong thời gian sớm nhất!
        </p>
        <button id="contact-reset" class="d-inline-flex align-items-center justify-content-center hb-px-6 hb-py-2_5 hb-text-xs hb-font-bold text-uppercase hb-tracking-wider hb-text-pink-600 hb-bg-white hb-border hb-border-pink-300 hb-rounded-md hb-hover-bg-pink-50 hb-transition-colors hb-shadow-sm">
          Gửi thêm tin nhắn khác
        </button>
      </div>`);
    form.replaceWith(success);
    success.querySelector('#contact-reset').addEventListener('click', function () {
      form.reset();
      success.replaceWith(form);
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    console.log('Form data:', data);
    showSuccess(data.name);
  });
})();
