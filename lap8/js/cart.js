/* Bài 2 & Bài 3 (+ Bài 5): Giỏ hàng lưu LocalStorage, Notification API khi Thanh Toán, Mã giảm giá & Lịch sử đơn hàng. */

(function () {
  "use strict";

  const CART_KEY = "lab08-cart";
  const ORDERS_KEY = "lab08-orders";
  let cart = [];
  let orders = [];
  let activePromo = null;

  function data() {
    return window.Lab08Data;
  }

  function findProduct(productId) {
    return data().products.find(function (product) {
      return product.id === productId;
    });
  }

  function findItem(productId) {
    return cart.find(function (item) {
      return item.productId === productId;
    });
  }

  function notify(message, type) {
    if (window.Lab08UI && window.Lab08UI.showToast) {
      window.Lab08UI.showToast(message, type);
    } else {
      window.alert(message);
    }
  }

  function getSubtotal() {
    return cart.reduce(function (total, item) {
      const product = findProduct(item.productId);
      if (!product) {
        return total;
      }
      return total + product.price * item.quantity;
    }, 0);
  }

  function getDiscountAmount(subtotal) {
    if (!activePromo || subtotal <= 0) {
      return 0;
    }
    if (activePromo.type === "percent") {
      return Math.round((subtotal * activePromo.value) / 100);
    }
    if (activePromo.type === "fixed") {
      return Math.min(subtotal, activePromo.value);
    }
    return 0;
  }

  function getTotalQuantity() {
    return cart.reduce(function (total, item) {
      return total + item.quantity;
    }, 0);
  }

  // Bài 2: Đọc & ghi giỏ hàng vào LocalStorage
  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed
        .filter(function (item) {
          const product = findProduct(item.productId);
          return (
            product &&
            Number.isInteger(item.quantity) &&
            item.quantity >= 1 &&
            item.quantity <= product.stock
          );
        })
        .map(function (item) {
          return { productId: item.productId, quantity: item.quantity };
        });
    } catch (error) {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function loadOrders() {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function saveOrders() {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }

  function createRow(item, flashId) {
    const product = findProduct(item.productId);
    const format = data().formatVND;
    const row = document.createElement("tr");

    if (item.productId === flashId) {
      row.className = "is-flash";
    }

    const nameCell = document.createElement("td");
    nameCell.textContent = product.name;

    const priceCell = document.createElement("td");
    priceCell.textContent = format(product.price);

    const qtyCell = document.createElement("td");
    const qty = document.createElement("div");
    qty.className = "qty-control";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.className = "qty-btn qty-minus";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Giảm số lượng " + product.name);

    const value = document.createElement("span");
    value.className = "qty-value";
    value.textContent = String(item.quantity);

    const plus = document.createElement("button");
    plus.type = "button";
    plus.className = "qty-btn qty-plus";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Tăng số lượng " + product.name);

    minus.addEventListener("click", function () {
      changeQuantity(item.productId, -1);
    });
    plus.addEventListener("click", function () {
      changeQuantity(item.productId, 1);
    });

    qty.appendChild(minus);
    qty.appendChild(value);
    qty.appendChild(plus);
    qtyCell.appendChild(qty);

    const lineCell = document.createElement("td");
    lineCell.className = "line-total";
    lineCell.textContent = format(product.price * item.quantity);

    const actionCell = document.createElement("td");
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-btn";
    removeButton.textContent = "Xóa";
    removeButton.addEventListener("click", function () {
      removeItem(item.productId);
    });
    actionCell.appendChild(removeButton);

    row.appendChild(nameCell);
    row.appendChild(priceCell);
    row.appendChild(qtyCell);
    row.appendChild(lineCell);
    row.appendChild(actionCell);
    return row;
  }

  function renderCart(options) {
    const tbody = document.getElementById("cartBody");
    const table = document.getElementById("cartTable");
    const empty = document.getElementById("cartEmpty");
    const totalEl = document.getElementById("cartTotal");
    const discountRow = document.getElementById("cartDiscountRow");
    const discountEl = document.getElementById("cartDiscount");
    const countEl = document.getElementById("cartCount");
    const headerCount = document.getElementById("headerCartCount");
    const checkoutButton = document.getElementById("checkoutBtn");
    const clearCartBtn = document.getElementById("clearCartBtn");
    const flashId = options && options.flashId;

    if (!tbody || !table || !empty || !totalEl || !countEl) {
      return;
    }

    tbody.innerHTML = "";

    if (cart.length === 0) {
      table.classList.add("hidden");
      empty.classList.remove("hidden");
    } else {
      table.classList.remove("hidden");
      empty.classList.add("hidden");
      cart.forEach(function (item) {
        if (findProduct(item.productId)) {
          tbody.appendChild(createRow(item, flashId));
        }
      });
    }

    const subtotal = getSubtotal();
    const discount = getDiscountAmount(subtotal);
    const finalTotal = Math.max(0, subtotal - discount);
    const quantity = getTotalQuantity();

    if (discountRow && discountEl) {
      discountRow.classList.toggle("hidden", discount === 0);
      discountEl.textContent = "−" + data().formatVND(discount);
    }

    totalEl.textContent = data().formatVND(finalTotal);
    countEl.textContent = quantity + " sản phẩm";
    if (headerCount) {
      headerCount.textContent = String(quantity);
    }
    if (checkoutButton) {
      checkoutButton.disabled = cart.length === 0;
    }
    if (clearCartBtn) {
      clearCartBtn.classList.toggle("hidden", cart.length === 0);
    }
  }

  function renderOrders() {
    const listEl = document.getElementById("historyList");
    const emptyEl = document.getElementById("historyEmpty");
    const clearBtn = document.getElementById("clearHistoryBtn");

    if (!listEl || !emptyEl) {
      return;
    }

    listEl.innerHTML = "";
    const hasOrders = orders.length > 0;
    listEl.classList.toggle("hidden", !hasOrders);
    emptyEl.classList.toggle("hidden", hasOrders);
    if (clearBtn) {
      clearBtn.classList.toggle("hidden", !hasOrders);
    }

    orders.forEach(function (order) {
      const li = document.createElement("li");
      li.className = "history-item";

      const left = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = "Đơn #" + order.id + " · " + order.itemsText;
      const meta = document.createElement("div");
      meta.className = "history-item-meta";
      meta.textContent = order.createdAt + (order.promo ? " · Mã: " + order.promo : "");
      left.appendChild(title);
      left.appendChild(meta);

      const right = document.createElement("strong");
      right.textContent = data().formatVND(order.total);

      li.appendChild(left);
      li.appendChild(right);
      listEl.appendChild(li);
    });
  }

  function add(productId) {
    const product = findProduct(productId);
    if (!product) {
      notify("Sản phẩm không tồn tại.", "error");
      return;
    }

    const item = findItem(productId);
    const nextQuantity = (item ? item.quantity : 0) + 1;

    if (nextQuantity > product.stock) {
      notify("Kho chỉ còn " + product.stock + " sản phẩm.", "error");
      return;
    }

    if (item) {
      item.quantity = nextQuantity;
    } else {
      cart.push({ productId: productId, quantity: 1 });
    }

    saveCart();
    renderCart({ flashId: productId });
    notify('Đã thêm "' + product.name + '" vào giỏ hàng.', "success");
  }

  function changeQuantity(productId, delta) {
    const item = findItem(productId);
    const product = findProduct(productId);

    if (!item || !product) {
      notify("Không tìm thấy sản phẩm trong giỏ hàng.", "error");
      return;
    }

    const nextQuantity = item.quantity + delta;

    if (nextQuantity < 1) {
      notify("Số lượng tối thiểu là 1. Dùng nút Xóa để bỏ sản phẩm.", "warning");
      return;
    }

    if (nextQuantity > product.stock) {
      notify("Kho chỉ còn " + product.stock + " sản phẩm.", "warning");
      return;
    }

    item.quantity = nextQuantity;
    saveCart();
    renderCart({ flashId: productId });
  }

  function removeItem(productId) {
    const index = cart.findIndex(function (item) {
      return item.productId === productId;
    });

    if (index === -1) {
      notify("Không tìm thấy sản phẩm để xóa.", "error");
      return;
    }

    const product = findProduct(productId);
    const name = product ? product.name : "sản phẩm";
    cart.splice(index, 1);
    saveCart();
    renderCart();
    notify('Đã xóa "' + name + '" khỏi giỏ hàng.', "warning");
  }

  function clearCart() {
    if (cart.length === 0) {
      return;
    }
    cart = [];
    saveCart();
    renderCart();
    notify("Đã xóa toàn bộ giỏ hàng.", "warning");
  }

  function applyPromoCode() {
    const input = document.getElementById("promoInput");
    const status = document.getElementById("promoStatus");
    if (!input || !status) {
      return;
    }

    const code = input.value.trim().toUpperCase();
    status.classList.remove("is-valid", "is-invalid");

    if (!code) {
      activePromo = null;
      status.textContent = "Đã bỏ mã giảm giá.";
      renderCart();
      return;
    }

    const promo = data().promoCodes[code];
    if (!promo) {
      activePromo = null;
      status.classList.add("is-invalid");
      status.textContent = "Mã không hợp lệ. Thử: COFFEE10 hoặc GIAM20K.";
      renderCart();
      return;
    }

    activePromo = promo;
    status.classList.add("is-valid");
    status.textContent = "Đã áp dụng " + promo.code + ": " + promo.label + ".";
    renderCart();
    notify("Áp dụng mã giảm giá " + promo.code + " thành công.", "success");
  }

  function showOrderSummary(lines, subtotal, discount, finalTotal) {
    const box = document.getElementById("orderSummary");
    if (!box) {
      return;
    }

    box.innerHTML = "";
    box.classList.remove("hidden");

    const title = document.createElement("h3");
    title.textContent = "Đơn hàng đã thanh toán";

    const list = document.createElement("ul");
    lines.forEach(function (line) {
      const item = document.createElement("li");
      item.textContent = line.name + " × " + line.quantity + " — " + data().formatVND(line.line);
      list.appendChild(item);
    });

    const totalLine = document.createElement("p");
    totalLine.textContent =
      (discount > 0
        ? "Tạm tính: " + data().formatVND(subtotal) + " · Giảm giá: −" + data().formatVND(discount) + " · "
        : "") +
      "Tổng thanh toán: " + data().formatVND(finalTotal);

    box.appendChild(title);
    box.appendChild(list);
    box.appendChild(totalLine);
  }

  // Bài 3: Notification API và xử lý trường hợp chưa cấp quyền
  function updateNotificationStatusUI() {
    const badge = document.getElementById("notificationStatus");
    const reqBtn = document.getElementById("requestNotificationBtn");
    if (!badge) {
      return;
    }

    badge.classList.remove("perm-granted", "perm-denied", "perm-default");

    if (!("Notification" in window)) {
      badge.textContent = "Không được hỗ trợ";
      badge.classList.add("perm-denied");
      if (reqBtn) {
        reqBtn.disabled = true;
      }
      return;
    }

    const perm = Notification.permission;
    if (perm === "granted") {
      badge.textContent = "Đã cấp quyền (granted)";
      badge.classList.add("perm-granted");
      if (reqBtn) {
        reqBtn.disabled = true;
        reqBtn.textContent = "Đã cấp quyền";
      }
    } else if (perm === "denied") {
      badge.textContent = "Đã bị từ chối (denied)";
      badge.classList.add("perm-denied");
      if (reqBtn) {
        reqBtn.disabled = false;
        reqBtn.textContent = "Hướng dẫn bật lại";
      }
    } else {
      badge.textContent = "Chưa cấp quyền (default)";
      badge.classList.add("perm-default");
      if (reqBtn) {
        reqBtn.disabled = false;
        reqBtn.textContent = "Yêu cầu quyền thông báo";
      }
    }
  }

  function showPurchaseSystemNotification() {
    const message = "Chúc mừng bạn đã mua hàng thành công";

    if (!("Notification" in window)) {
      notify("Trình duyệt không hỗ trợ Notification API. " + message + "!", "warning");
      return;
    }

    if (Notification.permission === "granted") {
      new Notification("Coffee Lab", { body: message });
      return;
    }

    if (Notification.permission === "default") {
      Notification.requestPermission()
        .then(function (permission) {
          updateNotificationStatusUI();
          if (permission === "granted") {
            new Notification("Coffee Lab", { body: message });
          } else {
            notify("Chưa được cấp quyền thông báo hệ thống (" + permission + "). " + message + "!", "warning");
          }
        })
        .catch(function () {
          notify("Không thể xin quyền thông báo. " + message + "!", "warning");
        });
      return;
    }

    // Notification.permission === "denied"
    notify(
      "Thông báo hệ thống chưa được cấp quyền (bị chặn). Hãy bật quyền Notification trong cài đặt trình duyệt. " +
        message +
        "!",
      "warning"
    );
  }

  function requestNotificationManually() {
    if (!("Notification" in window)) {
      notify("Trình duyệt của bạn không hỗ trợ Notification API.", "error");
      return;
    }
    if (Notification.permission === "denied") {
      notify("Quyền thông báo đang bị chặn. Vui lòng nhấn biểu tượng khóa trên thanh địa chỉ để cho phép Thông báo.", "warning");
      return;
    }
    if (Notification.permission === "granted") {
      notify("Trình duyệt đã được cấp quyền thông báo.", "success");
      return;
    }

    Notification.requestPermission().then(function (permission) {
      updateNotificationStatusUI();
      if (permission === "granted") {
        notify("Đã cấp quyền thông báo thành công!", "success");
      } else {
        notify("Bạn chưa cấp quyền thông báo (" + permission + ").", "warning");
      }
    });
  }

  function checkout() {
    if (cart.length === 0) {
      notify("Giỏ hàng đang trống, chưa thể thanh toán.", "error");
      return;
    }

    const snapshot = cart.map(function (item) {
      const product = findProduct(item.productId);
      return {
        name: product.name,
        quantity: item.quantity,
        line: product.price * item.quantity
      };
    });

    const subtotal = getSubtotal();
    const discount = getDiscountAmount(subtotal);
    const finalTotal = Math.max(0, subtotal - discount);

    const newOrder = {
      id: String(Date.now()).slice(-6),
      itemsText: snapshot
        .map(function (line) {
          return line.name + " × " + line.quantity;
        })
        .join(", "),
      total: finalTotal,
      promo: activePromo ? activePromo.code : null,
      createdAt: new Date().toLocaleString("vi-VN")
    };

    orders.unshift(newOrder);
    if (orders.length > 10) {
      orders = orders.slice(0, 10);
    }
    saveOrders();
    renderOrders();

    cart = [];
    activePromo = null;
    const promoInput = document.getElementById("promoInput");
    const promoStatus = document.getElementById("promoStatus");
    if (promoInput) {
      promoInput.value = "";
    }
    if (promoStatus) {
      promoStatus.textContent = "";
      promoStatus.classList.remove("is-valid", "is-invalid");
    }

    saveCart();
    renderCart();
    showOrderSummary(snapshot, subtotal, discount, finalTotal);
    notify("Chúc mừng bạn đã mua hàng thành công!", "success");

    // Bài 3: Hiển thị notification hệ thống & xử lý khi chưa cấp quyền
    showPurchaseSystemNotification();
  }

  function initCart() {
    cart = loadCart();
    orders = loadOrders();

    const checkoutButton = document.getElementById("checkoutBtn");
    const clearCartBtn = document.getElementById("clearCartBtn");
    const applyPromoBtn = document.getElementById("applyPromoBtn");
    const reqNotifBtn = document.getElementById("requestNotificationBtn");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");

    if (checkoutButton) {
      checkoutButton.addEventListener("click", checkout);
    }
    if (clearCartBtn) {
      clearCartBtn.addEventListener("click", clearCart);
    }
    if (applyPromoBtn) {
      applyPromoBtn.addEventListener("click", applyPromoCode);
    }
    if (reqNotifBtn) {
      reqNotifBtn.addEventListener("click", requestNotificationManually);
    }
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener("click", function () {
        orders = [];
        saveOrders();
        renderOrders();
        notify("Đã xóa lịch sử đơn hàng.", "warning");
      });
    }

    updateNotificationStatusUI();
    renderCart();
    renderOrders();
  }

  window.Lab08Cart = {
    init: initCart,
    add: add
  };
})();
