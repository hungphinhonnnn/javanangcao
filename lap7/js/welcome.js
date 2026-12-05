/* Bài 1 - Khối thông báo: ẩn lúc đầu, hiện sau 2 giây, ẩn sau 5 giây. */

function initWelcome() {
  const banner = document.getElementById("welcomeBanner");
  const closeButton = document.getElementById("welcomeClose");
  const replayButton = document.getElementById("replayWelcome");

  if (!banner) {
    return;
  }

  let showTimer = null;
  let hideTimer = null;
  let dismissed = false;

  function clearTimers() {
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
  }

  function hideBanner() {
    banner.classList.remove("is-visible");
    banner.setAttribute("aria-hidden", "true");
  }

  function showBanner() {
    if (dismissed) {
      return;
    }
    banner.classList.add("is-visible");
    banner.setAttribute("aria-hidden", "false");
  }

  function playWelcome() {
    clearTimers();
    dismissed = false;
    hideBanner();
    showTimer = window.setTimeout(showBanner, 2000);
    hideTimer = window.setTimeout(function () {
      if (!dismissed) {
        hideBanner();
      }
    }, 5000);
  }

  if (closeButton) {
    closeButton.addEventListener("click", function () {
      dismissed = true;
      clearTimers();
      hideBanner();
    });
  }

  if (replayButton) {
    replayButton.addEventListener("click", playWelcome);
  }

  playWelcome();
}

window.Lab07Welcome = { init: initWelcome };
