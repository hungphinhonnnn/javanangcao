/* Slider/Banner tự viết bằng JavaScript thuần, không dùng thư viện. */
(function () {
  'use strict';

  function initSlider() {
    var root = document.getElementById('heroSlider');
    if (!root || !SHOP_DATA.slides.length) return;

    root.innerHTML = SHOP_DATA.slides.map(function (slide, index) {
      return '<div class="slide' + (index === 0 ? ' is-active' : '') + '" style="background-image:url(\'' + slide.image + '\')">' +
        '<div class="container slide-inner">' +
          '<div class="slide-content">' +
            '<span class="eyebrow">' + slide.eyebrow + '</span>' +
            '<h2>' + slide.title + '</h2>' +
            '<p>' + slide.description + '</p>' +
            '<a class="btn btn-light" href="' + SHOP_DATA.base + slide.link + '">' + slide.cta + '</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('') +
      '<button type="button" class="slider-btn slider-prev" aria-label="Slide trước">‹</button>' +
      '<button type="button" class="slider-btn slider-next" aria-label="Slide sau">›</button>' +
      '<div class="slider-dots">' +
        SHOP_DATA.slides.map(function (slide, index) {
          return '<button type="button" class="slider-dot' + (index === 0 ? ' is-active' : '') +
            '" data-index="' + index + '" aria-label="Chuyển đến slide ' + (index + 1) + '"></button>';
        }).join('') +
      '</div>';

    var slideElements = root.querySelectorAll('.slide');
    var dotElements = root.querySelectorAll('.slider-dot');
    var current = 0;
    var timer = null;
    var delay = 5000;

    function show(index) {
      current = (index + slideElements.length) % slideElements.length;
      slideElements.forEach(function (element, i) {
        element.classList.toggle('is-active', i === current);
      });
      dotElements.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === current);
      });
    }

    function next() { show(current + 1); }
    function previous() { show(current - 1); }

    function start() {
      stop();
      timer = window.setInterval(next, delay);
    }

    function stop() {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    root.querySelector('.slider-next').addEventListener('click', function () { next(); start(); });
    root.querySelector('.slider-prev').addEventListener('click', function () { previous(); start(); });
    dotElements.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-index')));
        start();
      });
    });

    // Dừng tự động khi người dùng rê chuột vào banner để đọc nội dung.
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', start);

    // Hỗ trợ điều khiển bằng bàn phím khi banner được focus.
    root.tabIndex = 0;
    root.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { next(); start(); }
      if (event.key === 'ArrowLeft') { previous(); start(); }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });

    start();
  }

  window.Slider = { init: initSlider };
})();
