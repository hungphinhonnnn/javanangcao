/* ============================================================
   BÀI 3 - HIỂN THỊ DANH SÁCH SẢN PHẨM BẰNG DOM
   ============================================================ */

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const data = window.Lab06Data;
  grid.innerHTML = "";

  data.products.forEach(function (product) {
    // Tạo từng phần tử bằng DOM, không viết HTML riêng cho từng sản phẩm
    const card = document.createElement("div");
    card.className = "product";

    const media = document.createElement("div");
    media.className = "product-media";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";

    const body = document.createElement("div");
    body.className = "product-body";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const description = document.createElement("p");
    description.className = "product-desc";
    description.textContent = product.description;

    const price = document.createElement("div");
    price.className = "product-price";
    price.textContent = data.formatVND(product.price);

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "btn-add";
    addButton.textContent = "Thêm giỏ hàng";
    addButton.addEventListener("click", function () {
      window.Lab06Cart.add(product.id);
    });

    media.appendChild(image);
    body.appendChild(name);
    body.appendChild(description);
    body.appendChild(price);
    body.appendChild(addButton);
    card.appendChild(media);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

function initProducts() {
  renderProducts();
}

window.Lab06Products = {
  init: initProducts,
  render: renderProducts
};
