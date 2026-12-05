/* Hiển thị sản phẩm, danh mục và bộ lọc/sắp xếp/tìm kiếm. */
(function () {
  'use strict';

  var GROUP_LABELS = { new: 'Mới', hot: 'Hot', sale: 'Khuyến mãi' };

  // Tạo HTML cho một thẻ sản phẩm; dùng chung cho trang chủ và trang danh mục.
  function cardHtml(product) {
    var badgeClass = product.groups.indexOf('new') !== -1 ? 'new' : '';
    var highlight = product.groups.indexOf('hot') !== -1 ? ' is-highlight' : '';
    var specs = product.specs.map(function (spec) { return '<li>' + spec + '</li>'; }).join('');
    var oldPrice = product.oldPrice
      ? '<s>' + SHOP_DATA.formatPrice(product.oldPrice) + '</s>'
      : '';
    var discount = product.discount
      ? '<span class="discount-badge">-' + product.discount + '%</span>'
      : '';

    return '<article class="product-card' + highlight + '" data-product-id="' + product.id + '">' +
      '<div class="product-media">' +
        '<span class="product-badge ' + badgeClass + '">' + product.badge + '</span>' + discount +
        '<img src="' + product.image + '" alt="' + product.name + '" loading="lazy">' +
        '<div class="product-hover-info">' +
          '<strong>Xem nhanh thông số</strong>' +
          '<ul>' + specs + '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="product-body">' +
        '<span class="product-category">' + SHOP_DATA.getCategoryName(product.category) + '</span>' +
        '<h3 class="product-name">' + product.name + '</h3>' +
        '<div class="product-rating"><b>' + product.rating + ' / 5</b> | Đã bán ' + product.sold + '</div>' +
        '<div class="product-price"><strong>' + SHOP_DATA.formatPrice(product.price) + '</strong>' + oldPrice + '</div>' +
        '<div class="product-actions">' +
          '<button type="button" class="btn btn-primary" data-add-to-cart="' + product.id + '">Thêm giỏ hàng</button>' +
          '<button type="button" class="icon-btn-detail" data-quick-view="' + product.id + '">Chi tiết</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderGrid(containerId, products) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = products.map(cardHtml).join('');
  }

  // Trang chủ: danh mục + ba nhóm sản phẩm mới/hot/khuyến mãi.
  function initHome() {
    var categoryGrid = document.getElementById('categoryGrid');
    if (categoryGrid) {
      categoryGrid.innerHTML = SHOP_DATA.categories.map(function (category) {
        var count = SHOP_DATA.getProductsByCategory(category.id).length;
        return '<a class="category-card" href="' + SHOP_DATA.base + 'pages/products.html?category=' + category.id + '">' +
          '<img src="' + SHOP_DATA.base + 'images/' + category.image + '" alt="' + category.name + '">' +
          '<div class="category-card-body">' +
            '<h3>' + category.name + '</h3>' +
            '<p>' + category.description + '</p>' +
            '<span>' + count + ' sản phẩm - Xem ngay →</span>' +
          '</div>' +
        '</a>';
      }).join('');
    }

    renderGrid('newProducts', SHOP_DATA.getProductsByGroup('new'));
    renderGrid('hotProducts', SHOP_DATA.getProductsByGroup('hot'));
    renderGrid('flashSaleGrid', SHOP_DATA.getProductsByGroup('sale').slice(0, 4));
    renderGrid('saleProducts', SHOP_DATA.getProductsByGroup('sale'));
  }

  // Trang danh mục: lọc theo danh mục/nhóm/giá/từ khóa và sắp xếp.
  function initProductsPage() {
    if (!document.getElementById('productsGrid')) return;

    var params = new URLSearchParams(window.location.search);
    var state = {
      category: params.get('category') || 'all',
      group: params.get('group') || 'all',
      price: 'all',
      q: params.get('q') || '',
      sort: params.get('sort') || 'default'
    };

    var categoryFilter = document.getElementById('categoryFilter');
    var groupFilter = document.getElementById('groupFilter');
    var sortSelect = document.getElementById('sortSelect');
    var priceFilter = document.getElementById('priceFilter');
    var searchInput = document.getElementById('productSearch');
    var resultCount = document.getElementById('resultCount');
    var activeFilters = document.getElementById('activeFilters');
    var emptyState = document.getElementById('emptyState');

    // Kiểm tra giá trị từ URL, tránh giá trị lạ gây lỗi khi lọc.
    var validCategories = ['all'].concat(SHOP_DATA.categories.map(function (item) { return item.id; }));
    var validGroups = ['all', 'new', 'hot', 'sale'];
    var validSorts = ['default', 'price-asc', 'price-desc', 'name-asc', 'discount'];
    if (validCategories.indexOf(state.category) === -1) state.category = 'all';
    if (validGroups.indexOf(state.group) === -1) state.group = 'all';
    if (validSorts.indexOf(state.sort) === -1) state.sort = 'default';

    categoryFilter.innerHTML = [{ id: 'all', name: 'Tất cả' }].concat(SHOP_DATA.categories).map(function (category) {
      var count = category.id === 'all'
        ? SHOP_DATA.products.length
        : SHOP_DATA.getProductsByCategory(category.id).length;
      return '<button type="button" data-category="' + category.id + '">' +
        '<span>' + category.name + '</span><span>(' + count + ')</span></button>';
    }).join('');

    groupFilter.innerHTML = ['all', 'new', 'hot', 'sale'].map(function (group) {
      return '<button type="button" data-group="' + group + '">' +
        (group === 'all' ? 'Tất cả' : GROUP_LABELS[group]) + '</button>';
    }).join('');

    sortSelect.value = state.sort;
    priceFilter.value = state.price;
    searchInput.value = state.q;

    function matchPrice(product) {
      var price = product.price;
      if (state.price === 'under5') return price < 5000000;
      if (state.price === '5to15') return price >= 5000000 && price < 15000000;
      if (state.price === '15to25') return price >= 15000000 && price < 25000000;
      if (state.price === 'over25') return price >= 25000000;
      return true;
    }

    function sortProducts(list) {
      var sorted = list.slice();
      if (state.sort === 'price-asc') sorted.sort(function (a, b) { return a.price - b.price; });
      if (state.sort === 'price-desc') sorted.sort(function (a, b) { return b.price - a.price; });
      if (state.sort === 'name-asc') sorted.sort(function (a, b) { return a.name.localeCompare(b.name, 'vi'); });
      if (state.sort === 'discount') sorted.sort(function (a, b) { return b.discount - a.discount; });
      return sorted;
    }

    function syncUrl() {
      var query = new URLSearchParams();
      if (state.category !== 'all') query.set('category', state.category);
      if (state.group !== 'all') query.set('group', state.group);
      if (state.q) query.set('q', state.q);
      if (state.sort !== 'default') query.set('sort', state.sort);
      var suffix = query.toString() ? '?' + query.toString() : '';
      try {
        window.history.replaceState(null, '', window.location.pathname + suffix);
      } catch (error) {
        // Một số môi trường file:// không cho phép đổi URL: bỏ qua lỗi này.
      }
    }

    function renderChips() {
      var chips = [];
      if (state.category !== 'all') {
        var category = SHOP_DATA.categories.filter(function (item) { return item.id === state.category; })[0];
        chips.push('Danh mục: ' + (category ? category.name : state.category));
      }
      if (state.group !== 'all') chips.push('Nhóm: ' + GROUP_LABELS[state.group]);
      if (state.price !== 'all') chips.push('Giá: ' + priceFilter.options[priceFilter.selectedIndex].text);
      if (state.q) chips.push('Từ khóa: ' + state.q);
      activeFilters.innerHTML = chips.map(function (chip) { return '<span>' + chip + '</span>'; }).join('');
    }

    function applyFilters() {
      var keywordList = SHOP_DATA.searchProducts(state.q);
      var filtered = keywordList.filter(function (product) {
        return (state.category === 'all' || product.category === state.category) &&
          (state.group === 'all' || product.groups.indexOf(state.group) !== -1) &&
          matchPrice(product);
      });
      var sorted = sortProducts(filtered);

      renderGrid('productsGrid', sorted);
      resultCount.textContent = 'Tìm thấy ' + sorted.length + ' sản phẩm';
      emptyState.classList.toggle('hidden', sorted.length > 0);

      categoryFilter.querySelectorAll('[data-category]').forEach(function (button) {
        button.classList.toggle('is-active', button.getAttribute('data-category') === state.category);
      });
      groupFilter.querySelectorAll('[data-group]').forEach(function (button) {
        button.classList.toggle('is-active', button.getAttribute('data-group') === state.group);
      });
      renderChips();
      syncUrl();
    }

    function resetFilters() {
      state.category = 'all';
      state.group = 'all';
      state.price = 'all';
      state.q = '';
      state.sort = 'default';
      sortSelect.value = state.sort;
      priceFilter.value = state.price;
      searchInput.value = '';
      applyFilters();
    }

    categoryFilter.addEventListener('click', function (event) {
      var button = event.target.closest('[data-category]');
      if (!button) return;
      state.category = button.getAttribute('data-category');
      applyFilters();
    });

    groupFilter.addEventListener('click', function (event) {
      var button = event.target.closest('[data-group]');
      if (!button) return;
      state.group = button.getAttribute('data-group');
      applyFilters();
    });

    sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value;
      applyFilters();
    });

    priceFilter.addEventListener('change', function () {
      state.price = priceFilter.value;
      applyFilters();
    });

    searchInput.addEventListener('input', function () {
      state.q = searchInput.value;
      applyFilters();
    });

    document.getElementById('resetFilters').addEventListener('click', resetFilters);
    document.querySelectorAll('[data-reset-filters]').forEach(function (button) {
      button.addEventListener('click', resetFilters);
    });

    applyFilters();
  }

  window.ProductUI = {
    cardHtml: cardHtml,
    renderGrid: renderGrid,
    initHome: initHome,
    initProductsPage: initProductsPage
  };
})();
