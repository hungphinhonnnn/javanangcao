/* Thông báo Toast và hiệu ứng cuộn trang. */

(function () {
  "use strict";

  function showToast(message, type) {
    const wrap = document.getElementById("toastWrap");
    if (!wrap) {
      return;
    }

    const toast = document.createElement("div");
    toast.className = "toast" + (type ? " toast-" + type : "");
    toast.textContent = message;
    wrap.appendChild(toast);

    while (wrap.children.length > 4) {
      wrap.removeChild(wrap.firstElementChild);
    }

    window.setTimeout(function () {
      toast.classList.add("is-leaving");
      window.setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 280);
    }, 3000);
  }

  function initEffects() {
    document.documentElement.classList.add("js-effects");
    window.Lab08UI = { showToast: showToast };

    const nodes = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (node) {
        node.classList.add("is-in");
      });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });

    nodes.forEach(function (node) {
      observer.observe(node);
    });
  }

  window.Lab08Effects = { init: initEffects };
})();
