/* Bài 1 - Tạo giao diện Dark/Light mode và lưu trạng thái vào localStorage. */

(function () {
  "use strict";

  function syncThemeUI(theme) {
    const lightBtn = document.getElementById("lightBtn");
    const darkBtn = document.getElementById("darkBtn");
    const statusText = document.getElementById("themeStatusText");
    const isDark = theme === "dark";

    if (lightBtn) {
      lightBtn.classList.toggle("is-active", !isDark);
      lightBtn.setAttribute("aria-pressed", !isDark ? "true" : "false");
    }
    if (darkBtn) {
      darkBtn.classList.toggle("is-active", isDark);
      darkBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }
    if (statusText) {
      statusText.textContent = isDark ? "Dark Mode (#121212)" : "Light Mode (#ffffff)";
    }
  }

  function applyTheme(theme) {
    const normalized = theme === "dark" ? "dark" : "light";
    document.body.classList.remove("light", "dark");
    document.body.classList.add(normalized);
    localStorage.setItem("theme", normalized);
    syncThemeUI(normalized);
  }

  function initTheme() {
    const lightBtn = document.getElementById("lightBtn");
    const darkBtn = document.getElementById("darkBtn");
    const quickToggle = document.getElementById("quickToggleTheme");

    // Áp dụng theme đã lưu khi load trang
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      document.body.classList.remove("light", "dark");
      document.body.classList.add(savedTheme);
      syncThemeUI(savedTheme);
    } else {
      document.body.classList.remove("dark");
      document.body.classList.add("light");
      syncThemeUI("light");
    }

    // Bật Light Mode
    if (lightBtn) {
      lightBtn.addEventListener("click", function () {
        applyTheme("light");
      });
    }

    // Bật Dark Mode
    if (darkBtn) {
      darkBtn.addEventListener("click", function () {
        applyTheme("dark");
      });
    }

    if (quickToggle) {
      quickToggle.addEventListener("click", function () {
        const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
        applyTheme(nextTheme);
      });
    }
  }

  window.Lab08Theme = {
    init: initTheme,
    apply: applyTheme
  };
})();
