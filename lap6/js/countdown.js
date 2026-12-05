/* ============================================================
   BÀI 2 - ĐỒNG HỒ COUNTDOWN KHUYẾN MÃI
   Dùng setInterval() để cập nhật mỗi giây.
   ============================================================ */

function initCountdown() {
  const daysEl = document.getElementById("countDays");
  const hoursEl = document.getElementById("countHours");
  const minutesEl = document.getElementById("countMinutes");
  const secondsEl = document.getElementById("countSeconds");
  const messageEl = document.getElementById("countdownMessage");
  const saleCard = document.getElementById("saleCard");
  const testButton = document.getElementById("testCountdown");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
    return;
  }

  let endTime = 0;
  let timer = null;

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function updateCountdown() {
    let remaining = endTime - Date.now();
    if (remaining < 0) {
      remaining = 0;
    }

    const totalSeconds = Math.floor(remaining / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);

    if (remaining <= 0) {
      clearInterval(timer);
      if (messageEl) messageEl.classList.remove("hidden");
      if (saleCard) saleCard.classList.add("is-ended");
    }
  }

  function start(seconds) {
    clearInterval(timer);
    endTime = Date.now() + seconds * 1000;

    // Ẩn thông báo cũ và bỏ trạng thái kết thúc khi bắt đầu lại
    if (messageEl) messageEl.classList.add("hidden");
    if (saleCard) saleCard.classList.remove("is-ended");

    updateCountdown();
    timer = setInterval(updateCountdown, 1000);
  }

  // Mặc định đếm ngược 7 ngày
  start(7 * 24 * 60 * 60);

  // Nút hỗ trợ kiểm tra nhanh trạng thái kết thúc
  if (testButton) {
    testButton.addEventListener("click", function () {
      start(5);
    });
  }
}

window.Lab06Countdown = { init: initCountdown };
