/* Quản lý giỏ hàng bằng LocalStorage: thêm, xóa, đổi số lượng, tính tổng tiền. */
(function () {
  'use strict';

  var STORAGE_KEY = 'techzone_cart';
  var MAX_QUANTITY = 10;
  var listeners = [];

  // Đọc giỏ hàng, bỏ qua dữ liệu hỏng hoặc sản phẩm không còn tồn tại.
  function readCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (item) {
        return item && SHOP_DATA.getProductById(item.id) && Number(item.qty) > 0;
      }).map(function (item) {
        return { id: item.id, qty: Math.min(Number(item.qty), MAX_QUANTITY) };
      });
    } catch (error) {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    emitChange();
  }

  function emitChange() {
    listeners.forEach(function (listener) { listener(getItems()); });
  }

  function getItems() {
    return readCart();
  }

  function getDetailedItems() {
    return getItems().map(function (item) {
      var product = SHOP_DATA.getProductById(item.id);
      return {
        id: item.id,
        qty: item.qty,
        product: product,
        lineTotal: product.price * item.qty
      };
    });
  }

  function getItemCount() {
    return getItems().reduce(function (total, item) { return total + item.qty; }, 0);
  }

  function getSubtotal() {
    return getDetailedItems().reduce(function (total, item) { return total + item.lineTotal; }, 0);
  }

  function getShippingFee() {
    var subtotal = getSubtotal();
    if (subtotal === 0 || subtotal >= 1000000) return 0;
    return 30000;
  }

  function getTotal() {
    return getSubtotal() + getShippingFee();
  }

  function add(id, quantity) {
    var product = SHOP_DATA.getProductById(id);
    if (!product) return false;
    var amount = Math.max(1, Number(quantity) || 1);
    var items = getItems();
    var existing = items.filter(function (item) { return item.id === id; })[0];
    if (existing) {
      if (existing.qty >= MAX_QUANTITY) {
        showToast('Số lượng tối đa cho mỗi sản phẩm là ' + MAX_QUANTITY, 'error');
        return false;
      }
      existing.qty = Math.min(existing.qty + amount, MAX_QUANTITY);
    } else {
      items.push({ id: id, qty: Math.min(amount, MAX_QUANTITY) });
    }
    saveCart(items);
    showToast('Đã thêm "' + product.name + '" vào giỏ hàng', 'success');
    return true;
  }

  function updateQuantity(id, quantity) {
    var qty = Number(quantity);
    var items = getItems();
    if (!Number.isFinite(qty) || qty <= 0) {
      return remove(id);
    }
    var existing = items.filter(function (item) { return item.id === id; })[0];
    if (!existing) return false;
    existing.qty = Math.min(Math.floor(qty), MAX_QUANTITY);
    saveCart(items);
    return true;
  }

  function remove(id) {
    var items = getItems().filter(function (item) { return item.id !== id; });
    saveCart(items);
    showToast('Đã xóa sản phẩm khỏi giỏ hàng');
    return true;
  }

  function clear() {
    saveCart([]);
  }

  function subscribe(listener) {
    if (typeof listener === 'function') listeners.push(listener);
  }

  function showToast(message, type) {
    if (window.AppUI && AppUI.showToast) AppUI.showToast(message, type);
  }

  // Hiển thị số lượng trên header và danh sách giỏ hàng thu gọn.
  function renderHeader() {
    var count = getItemCount();
    document.querySelectorAll('[data-cart-count]').forEach(function (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'grid' : 'none';
    });

    var miniItems = document.getElementById('miniCartItems');
    var miniFoot = document.getElementById('miniCartFoot');
    if (!miniItems || !miniFoot) return;

    var items = getDetailedItems();
    if (!items.length) {
      miniItems.innerHTML = '<p style="padding:18px;text-align:center;color:var(--muted);font-size:13px">Giỏ hàng của bạn đang trống.</p>';
      miniFoot.innerHTML = '<a class="btn btn-dark btn-block" href="' + SHOP_DATA.base + 'pages/products.html">Xem sản phẩm</a>';
      return;
    }

    miniItems.innerHTML = items.map(function (item) {
      return '<div class="mini-cart-item">' +
        '<img src="' + item.product.image + '" alt="' + item.product.name + '">' +
        '<div class="mini-cart-item-info">' +
          '<strong>' + item.product.name + '</strong>' +
          '<small>Số lượng: ' + item.qty + '</small>' +
          '<span>' + SHOP_DATA.formatPrice(item.lineTotal) + '</span>' +
        '</div>' +
      '</div>';
    }).join('');

    miniFoot.innerHTML = '<p><span>Tổng cộng</span><strong>' + SHOP_DATA.formatPrice(getTotal()) + '</strong></p>' +
      '<a class="btn btn-primary btn-block" href="' + SHOP_DATA.base + 'pages/cart.html">Xem giỏ hàng</a>';
  }

  // Trang giỏ hàng: danh sách sản phẩm + bảng tính tiền.
  function renderCartPage() {
    var list = document.getElementById('cartItems');
    var summary = document.getElementById('cartSummary');
    var empty = document.getElementById('cartEmpty');
    if (!list || !summary) return;

    var items = getDetailedItems();
    empty.classList.toggle('hidden', items.length > 0);
    list.classList.toggle('hidden', items.length === 0);

    list.innerHTML = items.map(function (item) {
      return '<article class="cart-item">' +
        '<img src="' + item.product.image + '" alt="' + item.product.name + '">' +
        '<div class="cart-item-info">' +
          '<h3>' + item.product.name + '</h3>' +
          '<p>' + SHOP_DATA.getCategoryName(item.product.category) + ' | ' + item.product.color + '</p>' +
          '<strong>' + SHOP_DATA.formatPrice(item.product.price) + '</strong>' +
        '</div>' +
        '<div class="qty-control">' +
          '<button type="button" data-qty-change data-id="' + item.id + '" data-delta="-1" aria-label="Giảm số lượng">-</button>' +
          '<input type="number" class="cart-qty-input" data-qty-input data-id="' + item.id + '" value="' + item.qty + '" min="1" max="' + MAX_QUANTITY + '" aria-label="Số lượng">' +
          '<button type="button" data-qty-change data-id="' + item.id + '" data-delta="1" aria-label="Tăng số lượng">+</button>' +
        '</div>' +
        '<button type="button" class="remove-btn" data-cart-remove data-id="' + item.id + '">Xóa</button>' +
      '</article>';
    }).join('');

    summary.innerHTML = '<h2>Tóm tắt đơn hàng</h2>' +
      '<div class="summary-line"><span>Tổng số lượng</span><strong>' + getItemCount() + ' sản phẩm</strong></div>' +
      '<div class="summary-line"><span>Tạm tính</span><strong>' + SHOP_DATA.formatPrice(getSubtotal()) + '</strong></div>' +
      '<div class="summary-line"><span>Phí giao hàng</span><strong>' + (getShippingFee() === 0 ? 'Miễn phí' : SHOP_DATA.formatPrice(getShippingFee())) + '</strong></div>' +
      '<div class="summary-line total"><span>Tổng tiền</span><strong>' + SHOP_DATA.formatPrice(getTotal()) + '</strong></div>' +
      (items.length
        ? '<button type="submit" form="checkoutForm" class="btn btn-primary btn-block">Đặt hàng ngay</button>' +
          '<button type="button" class="btn btn-outline btn-block" id="clearCartBtn">Xóa toàn bộ giỏ hàng</button>'
        : '<a class="btn btn-dark btn-block" href="' + SHOP_DATA.base + 'pages/products.html">Chọn sản phẩm</a>') +
      '<small>Đơn từ 1.000.000₫ được miễn phí giao hàng.</small>';
  }

  // Gắn các sự kiện dùng chung cho mọi trang.
  function initCart() {
    subscribe(renderHeader);
    subscribe(renderCartPage);
    emitChange();
    showBadgesImmediately();

    document.addEventListener('click', function (event) {
      var addButton = event.target.closest('[data-add-to-cart]');
      if (addButton) {
        add(addButton.getAttribute('data-add-to-cart'), 1);
        return;
      }

      var qtyButton = event.target.closest('[data-qty-change]');
      if (qtyButton) {
        var id = qtyButton.getAttribute('data-id');
        var item = getItems().filter(function (entry) { return entry.id === id; })[0];
        if (item) updateQuantity(id, item.qty + Number(qtyButton.getAttribute('data-delta')));
        return;
      }

      var removeButton = event.target.closest('[data-cart-remove]');
      if (removeButton) {
        remove(removeButton.getAttribute('data-id'));
        return;
      }

      if (event.target.closest('#clearCartBtn')) {
        clear();
        showToast('Đã xóa toàn bộ giỏ hàng');
        return;
      }

      var cartButton = event.target.closest('#cartBtn');
      var miniCart = document.getElementById('miniCart');
      if (cartButton && miniCart) {
        var willOpen = miniCart.classList.contains('hidden');
        miniCart.classList.toggle('hidden', !willOpen);
        cartButton.setAttribute('aria-expanded', String(willOpen));
        return;
      }

      if (event.target.closest('[data-close-mini-cart]') && miniCart) {
        miniCart.classList.add('hidden');
        if (cartButton) cartButton.setAttribute('aria-expanded', 'false');
        return;
      }

      if (miniCart && !miniCart.contains(event.target) && !event.target.closest('#cartBtn')) {
        miniCart.classList.add('hidden');
      }
    });

    document.addEventListener('change', function (event) {
      var input = event.target.closest('[data-qty-input]');
      if (input) updateQuantity(input.getAttribute('data-id'), input.value);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        var miniCart = document.getElementById('miniCart');
        if (miniCart) miniCart.classList.add('hidden');
      }
    });
  }

  function showBadgesImmediately() {
    var count = getItemCount();
    document.querySelectorAll('[data-cart-count]').forEach(function (badge) {
      badge.textContent = count;
    });
  }

  window.Cart = {
    STORAGE_KEY: STORAGE_KEY,
    getItems: getItems,
    getDetailedItems: getDetailedItems,
    getItemCount: getItemCount,
    getSubtotal: getSubtotal,
    getShippingFee: getShippingFee,
    getTotal: getTotal,
    add: add,
    updateQuantity: updateQuantity,
    remove: remove,
    clear: clear,
    subscribe: subscribe,
    refresh: emitChange,
    init: initCart
  };
})();
