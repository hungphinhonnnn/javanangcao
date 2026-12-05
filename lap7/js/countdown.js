/* Bài 2 - Đếm ngược BIG SALE bằng setInterval, mỗi giây một lần. */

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
      window.clearInterval(timer);
      timer = null;
      if (messageEl) {
        messageEl.classList.remove("hidden");
      }
      if (saleCard) {
        saleCard.classList.add("is-ended");
      }
    }
  }

  function start(seconds) {
    window.clearInterval(timer);
    endTime = Date.now() + seconds * 1000;

    if (messageEl) {
      messageEl.classList.add("hidden");
    }
    if (saleCard) {
      saleCard.classList.remove("is-ended");
    }

    updateCountdown();
    timer = window.setInterval(updateCountdown, 1000);
  }

  // 2 ngày 20 giờ, gần banner BIG SALE trong đề
  start(2 * 24 * 60 * 60 + 20 * 60 * 60);

  if (testButton) {
    testButton.addEventListener("click", function () {
      start(5);
    });
  }
}

window.Lab07Countdown = { init: initCountdown };
