/* Danh sách sản phẩm, Like (LocalStorage), Tìm kiếm/Lọc/Sắp xếp và Quick View (Bài 5). */

(function () {
  "use strict";

  const LIKES_KEY = "lab08-likes";
  let currentQuickViewId = null;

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

  function openQuickView(productId) {
    const modal = document.getElementById("quickViewModal");
    if (!modal || !window.Lab08Data) {
      return;
    }

    const product = window.Lab08Data.products.find(function (item) {
      return item.id === productId;
    });
    if (!product) {
      return;
    }

    currentQuickViewId = product.id;
    document.getElementById("qvImage").src = product.image;
    document.getElementById("qvImage").alt = product.name;
    document.getElementById("qvOrigin").textContent = product.origin;
    document.getElementById("qvTitle").textContent = product.name;
    document.getElementById("qvPrice").textContent = window.Lab08Data.formatVND(product.price);
    document.getElementById("qvDesc").textContent = product.description;
    document.getElementById("qvRoast").textContent = product.roast;
    document.getElementById("qvNotes").textContent = product.notes;
    document.getElementById("qvStock").textContent = product.stock + " sản phẩm";

    modal.classList.remove("hidden");
  }

  function closeQuickView() {
    const modal = document.getElementById("quickViewModal");
    if (modal) {
      modal.classList.add("hidden");
    }
    currentQuickViewId = null;
  }

  function getFilteredProducts(likes) {
    const searchInput = document.getElementById("productSearch");
    const filterSelect = document.getElementById("productFilter");
    const sortSelect = document.getElementById("productSort");

    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const filterMode = filterSelect ? filterSelect.value : "all";
    const sortMode = sortSelect ? sortSelect.value : "default";

    let list = window.Lab08Data.products.slice();

    if (keyword) {
      list = list.filter(function (product) {
        return (
          product.name.toLowerCase().includes(keyword) ||
          product.origin.toLowerCase().includes(keyword)
        );
      });
    }

    if (filterMode === "liked") {
      list = list.filter(function (product) {
        return likes.has(product.id);
      });
    }

    if (sortMode === "price-asc") {
      list.sort(function (a, b) {
        return a.price - b.price;
      });
    } else if (sortMode === "price-desc") {
      list.sort(function (a, b) {
        return b.price - a.price;
      });
    }

    return list;
  }

  function renderProducts() {
    const grid = document.getElementById("productGrid");
    const emptyState = document.getElementById("productEmpty");
    if (!grid || !window.Lab08Data) {
      return;
    }

    const likes = loadLikes();
    const list = getFilteredProducts(likes);
    grid.innerHTML = "";

    if (emptyState) {
      emptyState.classList.toggle("hidden", list.length > 0);
    }

    list.forEach(function (product) {
      const card = document.createElement("article");
      card.className = "product";

      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.name;
      image.loading = "lazy";
      image.addEventListener("click", function () {
        openQuickView(product.id);
      });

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
        void likeButton.offsetWidth;
        likeButton.classList.add("is-pop");

        if (window.Lab08UI) {
          window.Lab08UI.showToast(
            likedNow ? "Đã thích " + product.name + "." : "Đã bỏ thích " + product.name + ".",
            likedNow ? "success" : "warning"
          );
        }

        const filterSelect = document.getElementById("productFilter");
        if (filterSelect && filterSelect.value === "liked") {
          renderProducts();
        }
      });

      const body = document.createElement("div");
      body.className = "product-body";

      const name = document.createElement("h3");
      name.textContent = product.name;

      const origin = document.createElement("p");
      origin.className = "product-origin";
      origin.textContent = product.origin;

      const price = document.createElement("p");
      price.className = "product-price";
      price.textContent = window.Lab08Data.formatVND(product.price);

      const actions = document.createElement("div");
      actions.className = "product-actions";

      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "btn-add";
      addButton.textContent = "Thêm giỏ hàng";
      addButton.addEventListener("click", function () {
        window.Lab08Cart.add(product.id);
      });

      const qvButton = document.createElement("button");
      qvButton.type = "button";
      qvButton.className = "btn-quickview";
      qvButton.textContent = "Xem nhanh";
      qvButton.addEventListener("click", function () {
        openQuickView(product.id);
      });

      actions.appendChild(addButton);
      actions.appendChild(qvButton);

      body.appendChild(name);
      body.appendChild(origin);
      body.appendChild(price);
      body.appendChild(actions);

      card.appendChild(image);
      card.appendChild(likeButton);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function initQuickViewModal() {
    const modal = document.getElementById("quickViewModal");
    const closeBtn = document.getElementById("qvClose");
    const addBtn = document.getElementById("qvAddBtn");

    if (closeBtn) {
      closeBtn.addEventListener("click", closeQuickView);
    }

    if (modal) {
      modal.addEventListener("click", function (event) {
        if (event.target === modal) {
          closeQuickView();
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && currentQuickViewId) {
        closeQuickView();
      }
    });

    if (addBtn) {
      addBtn.addEventListener("click", function () {
        if (currentQuickViewId && window.Lab08Cart) {
          window.Lab08Cart.add(currentQuickViewId);
          closeQuickView();
        }
      });
    }
  }

  function initProducts() {
    const searchInput = document.getElementById("productSearch");
    const filterSelect = document.getElementById("productFilter");
    const sortSelect = document.getElementById("productSort");

    if (searchInput) {
      searchInput.addEventListener("input", renderProducts);
    }
    if (filterSelect) {
      filterSelect.addEventListener("change", renderProducts);
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", renderProducts);
    }

    initQuickViewModal();
    renderProducts();
  }

  window.Lab08Products = {
    init: initProducts,
    render: renderProducts
  };
})();
