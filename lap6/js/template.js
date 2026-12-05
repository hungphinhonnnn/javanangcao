/* ============================================================
   BÀI 5 - RENDER DOM TỪ TEMPLATE
   Dùng thẻ <template> + cloneNode() để tạo giao diện từ dữ liệu JSON.
   ============================================================ */

function renderTemplateProducts() {
  const template = document.getElementById("productTemplate");
  const container = document.getElementById("templateList");
  const status = document.getElementById("templateStatus");

  if (!template || !container) {
    return;
  }

  const data = window.Lab06Data;
  container.innerHTML = "";

  data.products.forEach(function (product) {
    // Nhân bản mẫu giao diện dùng chung
    const fragment = template.content.cloneNode(true);

    const image = fragment.querySelector(".tpl-image");
    image.src = product.image;
    image.alt = product.name;

    fragment.querySelector(".tpl-name").textContent = product.name;
    fragment.querySelector(".tpl-desc").textContent = product.description;
    fragment.querySelector(".tpl-price").textContent = data.formatVND(product.price);
    fragment.querySelector(".tpl-stock").textContent = "Còn " + product.stock + " phần";

    container.appendChild(fragment);
  });

  if (status) {
    status.textContent =
      "Đã render " + data.products.length + " sản phẩm từ template. " +
      "Dữ liệu thay đổi sẽ tự động cập nhật giao diện.";
  }
}

// Cập nhật lại tất cả khu vực đang dùng chung mảng products
function refreshAllViews(message, type) {
  renderTemplateProducts();
  window.Lab06Products.render();
  window.Lab06Cart.render();

  if (message && window.Lab06UI) {
    window.Lab06UI.showToast(message, type);
  }
}

function initTemplate() {
  const increaseButton = document.getElementById("btnIncreasePrice");
  const resetButton = document.getElementById("btnResetPrice");

  if (increaseButton) {
    increaseButton.addEventListener("click", function () {
      const data = window.Lab06Data;
      data.products.forEach(function (product) {
        product.price = Math.round((product.price * 1.1) / 1000) * 1000;
      });
      refreshAllViews("Đã tăng giá tất cả sản phẩm thêm 10%.", "warning");
    });
  }

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      const data = window.Lab06Data;
      data.products.forEach(function (product) {
        product.price = data.originalPrices[product.id];
      });
      refreshAllViews("Đã khôi phục giá gốc cho tất cả sản phẩm.");
    });
  }

  renderTemplateProducts();
}

window.Lab06Template = {
  init: initTemplate,
  render: renderTemplateProducts
};
