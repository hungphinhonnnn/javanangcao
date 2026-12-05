/* Khởi tạo giao diện chung: header, tìm kiếm, modal, quick view và điều phối các trang. */
(function () {
  'use strict';

  var toastHost = null;

  function showToast(message, type) {
    if (!toastHost) return;
    var toast = document.createElement('div');
    toast.className = 'toast' + (type ? ' ' + type : '');
    toast.textContent = message;
    toastHost.appendChild(toast);
    window.setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all .25s ease';
      window.setTimeout(function () { toast.remove(); }, 250);
    }, 3200);
  }

  function createModal(id, innerHtml, small) {
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay hidden';
    overlay.id = id;
    overlay.innerHTML = '<div class="modal' + (small ? ' small' : '') + '">' + innerHtml + '</div>';
    document.body.appendChild(overlay);
    return overlay;
  }

  function showModal(overlay) {
    overlay.classList.remove('hidden');
    document.body.classList.add('body-locked');
  }

  function closeModal() {
    document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
      overlay.classList.add('hidden');
    });
    document.body.classList.remove('body-locked');
  }

  // Modal xem nhanh chi tiết sản phẩm.
  function createQuickViewModal() {
    var overlay = createModal('quickViewModal', '<button type="button" class="modal-close" data-modal-close aria-label="Đóng">×</button><div class="modal-body"></div>', false);
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) closeModal();
    });
  }

  function openQuickView(id) {
    var product = SHOP_DATA.getProductById(id);
    var overlay = document.getElementById('quickViewModal');
    if (!product || !overlay) return;

    var specs = product.specs.map(function (spec) { return '<li>' + spec + '</li>'; }).join('');
    var oldPrice = product.oldPrice ? '<s>' + SHOP_DATA.formatPrice(product.oldPrice) + '</s>' : '';

    overlay.querySelector('.modal-body').innerHTML =
      '<div class="quick-view">' +
        '<img src="' + product.image + '" alt="' + product.name + '">' +
        '<div>' +
          '<span class="eyebrow">' + SHOP_DATA.getCategoryName(product.category) + '</span>' +
          '<h2>' + product.name + '</h2>' +
          '<div class="product-rating"><b>' + product.rating + ' / 5</b> | Đã bán ' + product.sold + '</div>' +
          '<div class="price">' + SHOP_DATA.formatPrice(product.price) + oldPrice + '</div>' +
          '<p>' + product.description + '</p>' +
          '<ul>' + specs + '</ul>' +
          '<div class="qty-row">' +
            '<span><strong>Số lượng:</strong></span>' +
            '<div class="qty-control">' +
              '<button type="button" data-detail-qty data-delta="-1" aria-label="Giảm số lượng">-</button>' +
              '<input type="number" id="detailQty" value="1" min="1" max="10" aria-label="Số lượng">' +
              '<button type="button" data-detail-qty data-delta="1" aria-label="Tăng số lượng">+</button>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary" data-quick-add="' + product.id + '">Thêm vào giỏ hàng</button>' +
        '</div>' +
      '</div>';
    showModal(overlay);
  }

  // Modal đăng nhập / đăng ký / thông tin tài khoản.
  function createAuthModal() {
    var overlay = createModal('authModal',
      '<button type="button" class="modal-close" data-modal-close aria-label="Đóng">×</button>' +
      '<div class="modal-body">' +
        '<div class="auth-tabs">' +
          '<button type="button" data-auth-tab="login">Đăng nhập</button>' +
          '<button type="button" data-auth-tab="register">Đăng ký</button>' +
        '</div>' +
        '<div class="auth-panel" data-auth-panel="login">' +
          '<h2>Đăng nhập tài khoản</h2>' +
          '<form data-validate-form="login" novalidate>' +
            '<div class="form-group"><label for="lgUsername">Tên đăng nhập</label>' +
              '<input type="text" id="lgUsername" name="username" data-label="Tên đăng nhập" data-validate="required minlen:3" placeholder="Tên đăng nhập">' +
              '<small class="field-error" data-error-for="username"></small></div>' +
            '<div class="form-group"><label for="lgPassword">Mật khẩu</label>' +
              '<input type="password" id="lgPassword" name="password" data-label="Mật khẩu" data-validate="required minlen:6" placeholder="Mật khẩu">' +
              '<small class="field-error" data-error-for="password"></small></div>' +
            '<button type="submit" class="btn btn-primary btn-block">Đăng nhập</button>' +
            '<div class="form-message hidden" data-form-message></div>' +
          '</form>' +
        '</div>' +
        '<div class="auth-panel hidden" data-auth-panel="register">' +
          '<h2>Tạo tài khoản mới</h2>' +
          '<form data-validate-form="register-modal" novalidate>' +
            '<div class="form-group"><label for="rgName">Họ và tên</label>' +
              '<input type="text" id="rgName" name="name" data-label="Họ và tên" data-validate="required minlen:2" placeholder="Nguyễn Văn A">' +
              '<small class="field-error" data-error-for="name"></small></div>' +
            '<div class="form-group"><label for="rgEmail">Email</label>' +
              '<input type="email" id="rgEmail" name="email" data-label="Email" data-validate="required email" placeholder="ban@email.com">' +
              '<small class="field-error" data-error-for="email"></small></div>' +
            '<div class="form-group"><label for="rgPhone">Số điện thoại</label>' +
              '<input type="tel" id="rgPhone" name="phone" data-label="Số điện thoại" data-validate="required phone" placeholder="09xxxxxxxx">' +
              '<small class="field-error" data-error-for="phone"></small></div>' +
            '<div class="form-group"><label for="rgUsername">Tên đăng nhập</label>' +
              '<input type="text" id="rgUsername" name="username" data-label="Tên đăng nhập" data-validate="required minlen:3" placeholder="nguyenvana">' +
              '<small class="field-error" data-error-for="username"></small></div>' +
            '<div class="form-group"><label for="rgPassword">Mật khẩu</label>' +
              '<input type="password" id="rgPassword" name="password" data-label="Mật khẩu" data-validate="required minlen:6" placeholder="Ít nhất 6 ký tự">' +
              '<small class="field-error" data-error-for="password"></small></div>' +
            '<div class="form-group"><label for="rgConfirm">Xác nhận mật khẩu</label>' +
              '<input type="password" id="rgConfirm" name="confirm" data-label="Xác nhận mật khẩu" data-validate="required match:password" placeholder="Nhập lại mật khẩu">' +
              '<small class="field-error" data-error-for="confirm"></small></div>' +
            '<button type="submit" class="btn btn-primary btn-block">Đăng ký</button>' +
            '<div class="form-message hidden" data-form-message></div>' +
          '</form>' +
        '</div>' +
        '<div class="auth-panel hidden" data-auth-panel="account" id="accountPanel">' +
          '<h2>Tài khoản của bạn</h2>' +
          '<p id="accountInfo"></p>' +
          '<button type="button" class="btn btn-outline btn-block" id="logoutBtn">Đăng xuất</button>' +
        '</div>' +
      '</div>', true);

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) closeModal();
    });
  }

  function switchAuthTab(tab) {
    var overlay = document.getElementById('authModal');
    if (!overlay) return;
    var isAccount = tab === 'account';

    overlay.querySelectorAll('.auth-tabs').forEach(function (tabs) {
      tabs.classList.toggle('hidden', isAccount);
    });
    overlay.querySelectorAll('[data-auth-tab]').forEach(function (button) {
      button.classList.toggle('is-active', button.getAttribute('data-auth-tab') === tab);
    });
    overlay.querySelectorAll('[data-auth-panel]').forEach(function (panel) {
      panel.classList.toggle('hidden', panel.getAttribute('data-auth-panel') !== tab);
    });
    showModal(overlay);
  }

  function updateAuthUI() {
    var session = Account.getSession();
    document.querySelectorAll('[data-auth-label]').forEach(function (label) {
      label.textContent = session ? session.name : 'Đăng nhập';
    });
  }

  function openAuth() {
    var session = Account.getSession();
    if (!session) {
      switchAuthTab('login');
      return;
    }
    var info = document.getElementById('accountInfo');
    if (info) info.innerHTML = '<strong>' + session.name + '</strong><br>Email: ' + session.email;
    switchAuthTab('account');
  }

  // Header: menu mobile, ô tìm kiếm và gợi ý sản phẩm trực tiếp.
  function initHeader() {
    var menuToggle = document.getElementById('menuToggle');
    var nav = document.getElementById('mainNav');
    if (menuToggle && nav) {
      menuToggle.addEventListener('click', function () {
        var isOpen = nav.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
      });
      nav.addEventListener('click', function (event) {
        if (event.target.tagName === 'A') {
          nav.classList.remove('is-open');
          menuToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    var form = document.getElementById('headerSearchForm');
    var input = document.getElementById('headerSearch');
    var suggestions = document.getElementById('searchSuggestions');

    if (form && input) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var keyword = input.value.trim();
        var url = SHOP_DATA.base + 'pages/products.html' + (keyword ? '?q=' + encodeURIComponent(keyword) : '');
        window.location.href = url;
      });

      input.addEventListener('input', function () {
        var keyword = input.value.trim();
        if (!keyword || !suggestions) {
          if (suggestions) suggestions.classList.add('hidden');
          return;
        }
        var matches = SHOP_DATA.searchProducts(keyword).slice(0, 5);
        if (!matches.length) {
          suggestions.innerHTML = '<button type="button" disabled>Không có sản phẩm phù hợp</button>';
        } else {
          suggestions.innerHTML = matches.map(function (product) {
            return '<button type="button" data-suggest-id="' + product.id + '">' +
              '<span>' + product.name + '</span><strong>' + SHOP_DATA.formatPrice(product.price) + '</strong></button>';
          }).join('');
        }
        suggestions.classList.remove('hidden');
      });

      document.addEventListener('click', function (event) {
        if (suggestions && !event.target.closest('.search-box')) suggestions.classList.add('hidden');
      });

      if (suggestions) {
        suggestions.addEventListener('click', function (event) {
          var button = event.target.closest('[data-suggest-id]');
          if (!button) return;
          suggestions.classList.add('hidden');
          openQuickView(button.getAttribute('data-suggest-id'));
        });
      }
    }
  }

  // Các sự kiện toàn cục cho modal, quick view và đăng xuất.
  function initGlobalEvents() {
    document.addEventListener('click', function (event) {
      if (event.target.closest('[data-modal-close]')) {
        closeModal();
        return;
      }

      if (event.target.closest('[data-quick-view]')) {
        openQuickView(event.target.closest('[data-quick-view]').getAttribute('data-quick-view'));
        return;
      }

      var qtyButton = event.target.closest('[data-detail-qty]');
      if (qtyButton) {
        var qtyInput = document.getElementById('detailQty');
        if (qtyInput) {
          var next = Number(qtyInput.value) + Number(qtyButton.getAttribute('data-delta'));
          qtyInput.value = Math.min(10, Math.max(1, next));
        }
        return;
      }

      var quickAdd = event.target.closest('[data-quick-add]');
      if (quickAdd) {
        var amount = Number((document.getElementById('detailQty') || {}).value) || 1;
        if (Cart.add(quickAdd.getAttribute('data-quick-add'), amount)) closeModal();
        return;
      }

      if (event.target.closest('[data-auth-open]')) {
        openAuth();
        return;
      }

      if (event.target.closest('[data-auth-tab]')) {
        switchAuthTab(event.target.closest('[data-auth-tab]').getAttribute('data-auth-tab'));
        return;
      }

      if (event.target.closest('#logoutBtn')) {
        closeModal();
        Account.logout();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeModal();
    });
  }

  function initPage() {
    var page = document.body.getAttribute('data-page');
    if (page === 'home') {
      ProductUI.initHome();
      Slider.init();
      Countdown.init();
    } else if (page === 'products') {
      ProductUI.initProductsPage();
    }

    document.querySelectorAll('[data-year]').forEach(function (element) {
      element.textContent = new Date().getFullYear();
    });
  }

  function init() {
    toastHost = document.createElement('div');
    toastHost.className = 'toast-host';
    document.body.appendChild(toastHost);

    createQuickViewModal();
    createAuthModal();
    initGlobalEvents();
    Cart.init();
    initHeader();
    updateAuthUI();
    initPage();
    AppValidation.init();
  }

  window.AppUI = {
    showToast: showToast,
    openQuickView: openQuickView,
    closeModal: closeModal,
    switchAuthTab: switchAuthTab,
    updateAuthUI: updateAuthUI
  };

  document.addEventListener('DOMContentLoaded', init);
})();
