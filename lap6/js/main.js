/* ============================================================
   KHỞI TẠO CHUNG + THÔNG BÁO NỔI (TOAST)
   ============================================================ */

// Hiển thị thông báo nhỏ ở góc phải màn hình
function showToast(message, type) {
  const wrap = document.getElementById("toastWrap");
  if (!wrap) return;

  const toast = document.createElement("div");
  toast.className = "toast" + (type ? " " + type : "");
  toast.textContent = message;
  wrap.appendChild(toast);

  // Giới hạn tối đa 4 thông báo cùng lúc
  while (wrap.children.length > 4) {
    wrap.removeChild(wrap.firstElementChild);
  }

  // Tự động ẩn sau 3 giây
  window.setTimeout(function () {
    toast.style.transition = "opacity .25s ease, transform .25s ease";
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    window.setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 260);
  }, 3000);
}

document.addEventListener("DOMContentLoaded", function () {
  // Cho các file khác dùng chung hàm thông báo
  window.Lab06UI = { showToast: showToast };

  // Khởi tạo lần lượt 6 bài
  window.Lab06Student.init();       // Bài 1
  window.Lab06Countdown.init();     // Bài 2
  window.Lab06Products.init();      // Bài 3
  window.Lab06Cart.init();          // Bài 4
  window.Lab06Template.init();      // Bài 5
  window.Lab06ModelsDemo.init();    // Bài 6
});
