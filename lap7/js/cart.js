/* Bài 4 - Giỏ hàng: đổi số lượng cập nhật tiền, xóa thì gỡ khỏi mảng. */

(function () {
  "use strict";

  const CART_KEY = "lab07-cart";
  let cart = [];

  function data() {
    return window.Lab07Data;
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
    if (window.Lab07UI && window.Lab07UI.showToast) {
      window.Lab07UI.showToast(message, type);
    } else {
      window.alert(message);
    }
  }

  function getTotal() {
    return cart.reduce(function (total, item) {
      const product = findProduct(item.productId);
      if (!product) {
        return total;
      }
      return total + product.price * item.quantity;
    }, 0);
  }

  function getTotalQuantity() {
    return cart.reduce(function (total, item) {
      return total + item.quantity;
    }, 0);
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(function (item) {
        const product = findProduct(item.productId);
        return product &&
          Number.isInteger(item.quantity) &&
          item.quantity >= 1 &&
          item.quantity <= product.stock;
      }).map(function (item) {
        return { productId: item.productId, quantity: item.quantity };
      });
    } catch (error) {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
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
    const countEl = document.getElementById("cartCount");
    const headerCount = document.getElementById("headerCartCount");
    const checkoutButton = document.getElementById("checkoutBtn");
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

    const quantity = getTotalQuantity();
    totalEl.textContent = data().formatVND(getTotal());
    countEl.textContent = quantity + " sản phẩm";
    if (headerCount) {
      headerCount.textContent = String(quantity);
    }
    if (checkoutButton) {
      checkoutButton.disabled = cart.length === 0;
    }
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
    const confirmed = window.confirm('Xóa "' + name + '" khỏi giỏ hàng?');
    if (!confirmed) {
      return;
    }

    cart.splice(index, 1);
    saveCart();
    renderCart();
    notify('Đã xóa "' + name + '" khỏi giỏ hàng.', "warning");
  }

  function showOrderSummary(lines, total) {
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
    totalLine.textContent = "Tổng tiền: " + data().formatVND(total);

    box.appendChild(title);
    box.appendChild(list);
    box.appendChild(totalLine);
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
    const total = getTotal();
    const preview = snapshot.map(function (line) {
      return line.name + " × " + line.quantity;
    }).join("\n");

    const confirmed = window.confirm(
      "Xác nhận thanh toán?\n\n" + preview + "\n\nTổng: " + data().formatVND(total)
    );
    if (!confirmed) {
      return;
    }

    cart = [];
    saveCart();
    renderCart();
    showOrderSummary(snapshot, total);
    notify("Thanh toán thành công. Cảm ơn bạn đã mua hàng.", "success");
  }

  function initCart() {
    cart = loadCart();
    const checkoutButton = document.getElementById("checkoutBtn");
    if (checkoutButton) {
      checkoutButton.addEventListener("click", checkout);
    }
    renderCart();
  }

  window.Lab07Cart = {
    init: initCart,
    add: add
  };
})();
