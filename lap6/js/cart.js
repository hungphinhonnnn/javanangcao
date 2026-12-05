/* ============================================================
   BÀI 4 - XÂY DỰNG GIỎ HÀNG
   Lưu sản phẩm đã chọn, tự động tính tiền và cập nhật giao diện.
   ============================================================ */

(function () {
  "use strict";

  // Mảng giỏ hàng: mỗi phần tử có dạng { productId, quantity }
  let cart = [];

  function getData() {
    return window.Lab06Data;
  }

  function findProduct(productId) {
    return getData().products.find(function (product) {
      return product.id === productId;
    });
  }

  function findItem(productId) {
    return cart.find(function (item) {
      return item.productId === productId;
    });
  }

  function notify(message, type) {
    if (window.Lab06UI && window.Lab06UI.showToast) {
      window.Lab06UI.showToast(message, type);
    } else {
      window.alert(message);
    }
  }

  function getTotal() {
    return cart.reduce(function (total, item) {
      const product = findProduct(item.productId);
      if (!product) return total;
      return total + product.price * item.quantity;
    }, 0);
  }

  function getTotalQuantity() {
    return cart.reduce(function (total, item) {
      return total + item.quantity;
    }, 0);
  }

  // Thêm sản phẩm vào giỏ; nếu đã có thì tăng số lượng
  function add(productId, quantity) {
    const amount = quantity || 1;
    const product = findProduct(productId);

    if (!product) {
      notify("Sản phẩm không tồn tại.", "error");
      return;
    }

    const item = findItem(productId);
    const currentQuantity = item ? item.quantity : 0;
    const newQuantity = currentQuantity + amount;

    if (newQuantity > product.stock) {
      notify("Không đủ hàng. Kho chỉ còn " + product.stock + " sản phẩm.", "error");
      return;
    }

    if (item) {
      item.quantity = newQuantity;
    } else {
      cart.push({ productId: productId, quantity: amount });
    }

    renderCart();
    notify('Đã thêm "' + product.name + '" vào giỏ hàng.');
  }

  // Tăng/giảm số lượng của một sản phẩm trong giỏ
  function changeQuantity(productId, delta) {
    const item = findItem(productId);
    const product = findProduct(productId);

    if (!item || !product) {
      notify("Không tìm thấy sản phẩm trong giỏ hàng.", "error");
      return;
    }

    const newQuantity = item.quantity + delta;

    if (newQuantity < 1) {
      notify("Số lượng tối thiểu là 1. Dùng nút Xóa để bỏ sản phẩm.", "warning");
      return;
    }

    if (newQuantity > product.stock) {
      notify("Kho chỉ còn " + product.stock + " sản phẩm.", "warning");
      return;
    }

    item.quantity = newQuantity;
    renderCart();
  }

  // Xóa sản phẩm khỏi giỏ
  function remove(productId) {
    const index = cart.findIndex(function (item) {
      return item.productId === productId;
    });

    if (index === -1) {
      notify("Không tìm thấy sản phẩm để xóa.", "error");
      return;
    }

    const removed = cart.splice(index, 1)[0];
    const product = findProduct(removed.productId);
    renderCart();
    notify('Đã xóa "' + (product ? product.name : "sản phẩm") + '" khỏi giỏ hàng.');
  }

  // Tạo một dòng trong bảng giỏ hàng
  function createRow(item, index) {
    const product = findProduct(item.productId);
    const formatVND = getData().formatVND;
    const lineTotal = product.price * item.quantity;

    const row = document.createElement("tr");
    row.innerHTML =
      '<td>' +
        '<div class="cart-product">' +
          '<img src="' + product.image + '" alt="' + product.name + '">' +
          '<div>' +
            '<strong>' + (index + 1) + ". " + product.name + '</strong>' +
            '<small>Tồn kho: ' + product.stock + '</small>' +
          '</div>' +
        '</div>' +
      '</td>' +
      '<td class="cart-price">' + formatVND(product.price) + '</td>' +
      '<td>' +
        '<div class="qty-control">' +
          '<button type="button" class="qty-btn" data-action="minus" aria-label="Giảm số lượng">-</button>' +
          '<span class="qty-value">' + item.quantity + '</span>' +
          '<button type="button" class="qty-btn" data-action="plus" aria-label="Tăng số lượng">+</button>' +
        '</div>' +
      '</td>' +
      '<td class="cart-line-total">' + formatVND(lineTotal) + '</td>' +
      '<td>' +
        '<button type="button" class="remove-btn" data-action="remove">Xóa</button>' +
      '</td>';

    row.querySelector('[data-action="minus"]').addEventListener("click", function () {
      changeQuantity(item.productId, -1);
    });

    row.querySelector('[data-action="plus"]').addEventListener("click", function () {
      changeQuantity(item.productId, 1);
    });

    row.querySelector('[data-action="remove"]').addEventListener("click", function () {
      remove(item.productId);
    });

    return row;
  }

  // Render toàn bộ giỏ hàng
  function renderCart() {
    const tbody = document.getElementById("cartBody");
    const table = document.getElementById("cartTable");
    const empty = document.getElementById("cartEmpty");
    const totalEl = document.getElementById("cartTotal");
    const countEl = document.getElementById("cartCount");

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

      cart.forEach(function (item, index) {
        tbody.appendChild(createRow(item, index));
      });
    }

    totalEl.textContent = getData().formatVND(getTotal());
    countEl.textContent = getTotalQuantity() + " sản phẩm";
  }

  // Thanh toán: xác nhận rồi làm trống giỏ hàng
  function checkout() {
    if (cart.length === 0) {
      notify("Giỏ hàng đang trống, chưa thể thanh toán.", "error");
      return;
    }

    const total = getTotal();
    const confirmed = window.confirm(
      "Xác nhận thanh toán " + getData().formatVND(total) + " cho " +
      getTotalQuantity() + " sản phẩm?"
    );

    if (!confirmed) {
      return;
    }

    cart = [];
    renderCart();
    notify("Thanh toán thành công! Cảm ơn bạn đã mua hàng.");
  }

  function initCart() {
    const checkoutButton = document.getElementById("checkoutBtn");
    if (checkoutButton) {
      checkoutButton.addEventListener("click", checkout);
    }
    renderCart();
  }

  // Xuất các hàm cần dùng cho các file khác
  window.Lab06Cart = {
    init: initCart,
    add: add,
    render: renderCart,
    getTotal: getTotal
  };
})();
