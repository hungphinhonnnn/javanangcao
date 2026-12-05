/* Bài 3 - Danh sách sản phẩm và icon trái tim đổi màu khi click. */

const LIKES_KEY = "lab07-likes";

function loadLikes() {
  try {
    const raw = localStorage.getItem(LIKES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) {
      return new Set();
    }
    return new Set(list);
  } catch (error) {
    return new Set();
  }
}

function saveLikes(likes) {
  localStorage.setItem(LIKES_KEY, JSON.stringify(Array.from(likes)));
}

function createHeartIcon() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z");
  svg.appendChild(path);
  return svg;
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid || !window.Lab07Data) {
    return;
  }

  const likes = loadLikes();
  grid.innerHTML = "";

  window.Lab07Data.products.forEach(function (product) {
    const card = document.createElement("article");
    card.className = "product";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";

    const likeButton = document.createElement("button");
    likeButton.type = "button";
    likeButton.className = "like-btn" + (likes.has(product.id) ? " is-liked" : "");
    likeButton.setAttribute("aria-label", "Thích " + product.name);
    likeButton.setAttribute("aria-pressed", likes.has(product.id) ? "true" : "false");
    likeButton.appendChild(createHeartIcon());

    likeButton.addEventListener("click", function () {
      const likedNow = !likes.has(product.id);
      if (likedNow) {
        likes.add(product.id);
      } else {
        likes.delete(product.id);
      }
      saveLikes(likes);
      likeButton.classList.toggle("is-liked", likedNow);
      likeButton.setAttribute("aria-pressed", likedNow ? "true" : "false");
      likeButton.classList.remove("is-pop");
      // Đọc lại layout để animation chạy lại mỗi lần bấm
      void likeButton.offsetWidth;
      likeButton.classList.add("is-pop");

      if (window.Lab07UI) {
        window.Lab07UI.showToast(
          likedNow ? "Đã thích " + product.name + "." : "Đã bỏ thích " + product.name + ".",
          likedNow ? "success" : "warning"
        );
      }
    });

    const body = document.createElement("div");
    body.className = "product-body";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = window.Lab07Data.formatVND(product.price);

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "btn-add";
    addButton.textContent = "Thêm giỏ hàng";
    addButton.addEventListener("click", function () {
      window.Lab07Cart.add(product.id);
    });

    body.appendChild(name);
    body.appendChild(price);
    body.appendChild(addButton);
    card.appendChild(image);
    card.appendChild(likeButton);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

function initProducts() {
  renderProducts();
}

window.Lab07Products = { init: initProducts };
